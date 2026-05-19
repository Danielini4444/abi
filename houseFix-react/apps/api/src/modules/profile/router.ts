import { Router } from 'express';
import { eq, and, ne } from 'drizzle-orm';
import { users, refreshTokens } from '@housefix/db-schema';
import {
  updateProfileRequest,
  changePasswordRequest,
  deleteAccountRequest,
} from '@housefix/schema';
import { db } from '../../db/client.js';
import { hashPassword, verifyPassword } from '../../auth/password.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();
router.use(requireAuth);

router.patch('/', validate(updateProfileRequest), async (req, res) => {
  const { name, email } = getValidated<{ name: string; email: string }>(req);
  const uid = req.user!.sub;
  const [conflict] = await db.select({ id: users.id }).from(users)
    .where(and(eq(users.email, email), ne(users.id, uid))).limit(1);
  if (conflict) { res.status(409).json({ error: 'Correo ya en uso' }); return; }
  await db.update(users).set({ name, email, emailVerifiedAt: null }).where(eq(users.id, uid));
  res.json({ ok: true });
});

router.put('/password', validate(changePasswordRequest), async (req, res) => {
  const { current_password, password } = getValidated<{ current_password: string; password: string }>(req);
  const uid = req.user!.sub;
  const [user] = await db.select().from(users).where(eq(users.id, uid)).limit(1);
  if (!user || !(await verifyPassword(current_password, user.password))) {
    res.status(401).json({ error: 'Contraseña actual incorrecta' }); return;
  }
  const hash = await hashPassword(password);
  await db.update(users).set({ password: hash }).where(eq(users.id, uid));
  await db.update(refreshTokens).set({ revokedAt: new Date() })
    .where(eq(refreshTokens.userId, uid));
  res.json({ ok: true });
});

router.delete('/', validate(deleteAccountRequest), async (req, res) => {
  const { password } = getValidated<{ password: string }>(req);
  const uid = req.user!.sub;
  const [user] = await db.select().from(users).where(eq(users.id, uid)).limit(1);
  if (!user || !(await verifyPassword(password, user.password))) {
    res.status(401).json({ error: 'Contraseña incorrecta' }); return;
  }
  await db.update(users).set({ isActive: false }).where(eq(users.id, uid));
  await db.update(refreshTokens).set({ revokedAt: new Date() })
    .where(eq(refreshTokens.userId, uid));
  res.clearCookie('rt', { path: '/api/auth' });
  res.json({ ok: true });
});

export default router;
