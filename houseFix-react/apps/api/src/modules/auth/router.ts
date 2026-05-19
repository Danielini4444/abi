import { Router } from 'express';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { eq, and, isNull, gt } from 'drizzle-orm';
import { users, refreshTokens, passwordResetTokens } from '@housefix/db-schema';
import {
  loginRequest,
  twoFactorVerifyRequest,
  forgotPasswordRequest,
  resetPasswordRequest,
} from '@housefix/schema';
import { db } from '../../db/client.js';
import { hashPassword, verifyPassword, generateSixDigitCode } from '../../auth/password.js';
import {
  signAccess, signRefresh, signPending2FA, verifyRefresh, verifyPending2FA,
} from '../../auth/jwt.js';
import { mailer } from '../../auth/mail.js';
import { validate, getValidated } from '../../utils/validate.js';
import { requireAuth } from '../../auth/middleware.js';
import { env } from '../../env.js';

const router = Router();

const REFRESH_COOKIE = 'rt';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const SHA = (s: string) => createHash('sha256').update(s).digest('hex');

function setRefreshCookie(res: any, token: string) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: REFRESH_TTL_MS,
  });
}

async function issueSession(userId: number, role: 'manager' | 'employee', req: any, res: any) {
  const access = signAccess({ sub: userId, role });
  const jti = randomUUID();
  const refresh = signRefresh({ sub: userId, jti });
  await db.insert(refreshTokens).values({
    id: jti,
    userId,
    tokenHash: SHA(refresh),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    userAgent: req.headers['user-agent'] ?? null,
    ip: (req.ip || req.socket?.remoteAddress) ?? null,
  });
  setRefreshCookie(res, refresh);
  return access;
}

router.post('/login', validate(loginRequest), async (req, res) => {
  const { email, password } = getValidated<{ email: string; password: string }>(req);
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !user.isActive || !(await verifyPassword(password, user.password))) {
    res.status(401).json({ error: 'Credenciales inválidas' });
    return;
  }

  if (user.role === 'employee') {
    const access = await issueSession(user.id, user.role, req, res);
    res.json({
      kind: 'full',
      access,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
    return;
  }

  const code = generateSixDigitCode();
  const codeHash = await hashPassword(code);
  await db.update(users)
    .set({ twoFactorCodeHash: codeHash, twoFactorExpiresAt: new Date(Date.now() + 10 * 60 * 1000) })
    .where(eq(users.id, user.id));
  await mailer.sendTwoFactorCode(user.email, code);
  const pending2fa = signPending2FA({ sub: user.id });
  res.json({ kind: 'pending2fa', pending2fa });
});

router.post('/2fa/verify', validate(twoFactorVerifyRequest), async (req, res) => {
  const { code } = getValidated<{ code: string }>(req);
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) { res.status(401).json({ error: 'No pending session' }); return; }
  let sub: number;
  try { sub = verifyPending2FA(header.slice(7)).sub; } catch { res.status(401).json({ error: 'Pending session expired' }); return; }
  const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
  if (!user || !user.twoFactorCodeHash || !user.twoFactorExpiresAt) {
    res.status(401).json({ error: 'Sin código pendiente' }); return;
  }
  if (user.twoFactorExpiresAt.getTime() < Date.now()) {
    res.status(401).json({ error: 'Código expirado' }); return;
  }
  if (!(await verifyPassword(code, user.twoFactorCodeHash))) {
    res.status(401).json({ error: 'Código inválido' }); return;
  }
  await db.update(users)
    .set({ twoFactorCodeHash: null, twoFactorExpiresAt: null })
    .where(eq(users.id, user.id));
  const access = await issueSession(user.id, user.role, req, res);
  res.json({
    kind: 'full',
    access,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

router.post('/2fa/resend', async (req, res) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) { res.status(401).json({ error: 'No pending session' }); return; }
  let sub: number;
  try { sub = verifyPending2FA(header.slice(7)).sub; } catch { res.status(401).json({ error: 'Pending session expired' }); return; }
  const [user] = await db.select().from(users).where(eq(users.id, sub)).limit(1);
  if (!user) { res.status(404).json({ error: 'No encontrado' }); return; }
  const code = generateSixDigitCode();
  const codeHash = await hashPassword(code);
  await db.update(users)
    .set({ twoFactorCodeHash: codeHash, twoFactorExpiresAt: new Date(Date.now() + 10 * 60 * 1000) })
    .where(eq(users.id, user.id));
  await mailer.sendTwoFactorCode(user.email, code);
  res.json({ ok: true });
});

router.post('/refresh', async (req, res) => {
  if (req.headers['x-refresh'] !== '1') { res.status(400).json({ error: 'X-Refresh header required' }); return; }
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) { res.status(401).json({ error: 'No refresh token' }); return; }
  let claims;
  try { claims = verifyRefresh(token); } catch { res.status(401).json({ error: 'Invalid refresh token' }); return; }
  const [rt] = await db.select().from(refreshTokens)
    .where(and(eq(refreshTokens.id, claims.jti), isNull(refreshTokens.revokedAt), gt(refreshTokens.expiresAt, new Date())))
    .limit(1);
  if (!rt || rt.tokenHash !== SHA(token)) { res.status(401).json({ error: 'Refresh revoked' }); return; }
  const [user] = await db.select().from(users).where(eq(users.id, claims.sub)).limit(1);
  if (!user || !user.isActive) { res.status(401).json({ error: 'User disabled' }); return; }
  await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, rt.id));
  const access = await issueSession(user.id, user.role, req, res);
  res.json({ access, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.post('/logout', requireAuth, async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const { jti } = verifyRefresh(token);
      await db.update(refreshTokens).set({ revokedAt: new Date() }).where(eq(refreshTokens.id, jti));
    } catch {}
  }
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const [user] = await db.select().from(users).where(eq(users.id, req.user!.sub)).limit(1);
  if (!user) { res.status(404).json({ error: 'Not found' }); return; }
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.post('/forgot', validate(forgotPasswordRequest), async (req, res) => {
  const { email } = getValidated<{ email: string }>(req);
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (user && user.isActive) {
    const token = randomBytes(32).toString('hex');
    await db.insert(passwordResetTokens).values({
      userId: user.id,
      tokenHash: SHA(token),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });
    await mailer.sendPasswordReset(user.email, `${env.WEB_URL}/reset?token=${token}`);
  }
  res.json({ ok: true });
});

router.post('/reset', validate(resetPasswordRequest), async (req, res) => {
  const { token, password } = getValidated<{ token: string; password: string }>(req);
  const [row] = await db.select().from(passwordResetTokens)
    .where(and(
      eq(passwordResetTokens.tokenHash, SHA(token)),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, new Date()),
    ))
    .limit(1);
  if (!row) { res.status(400).json({ error: 'Token inválido o expirado' }); return; }
  const hash = await hashPassword(password);
  await db.update(users).set({ password: hash }).where(eq(users.id, row.userId));
  await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, row.id));
  await db.update(refreshTokens).set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.userId, row.userId), isNull(refreshTokens.revokedAt)));
  res.json({ ok: true });
});

export default router;
