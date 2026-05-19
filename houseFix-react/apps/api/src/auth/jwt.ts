import jwt from 'jsonwebtoken';
import { env } from '../env.js';

export type AccessClaims = { sub: number; role: 'manager' | 'employee'; scope: 'full' };
export type RefreshClaims = { sub: number; jti: string; scope: 'refresh' };
export type Pending2FAClaims = { sub: number; scope: '2fa_pending' };

const ACCESS_TTL = '15m';
const REFRESH_TTL = '7d';
const PENDING2FA_TTL = '10m';

export function signAccess(c: Omit<AccessClaims, 'scope'>): string {
  return jwt.sign({ ...c, scope: 'full' }, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}
export function verifyAccess(token: string): AccessClaims {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessClaims;
  if (decoded.scope !== 'full') throw new Error('Invalid scope');
  return decoded;
}

export function signRefresh(c: Omit<RefreshClaims, 'scope'>): string {
  return jwt.sign({ ...c, scope: 'refresh' }, env.JWT_REFRESH_SECRET, { expiresIn: REFRESH_TTL });
}
export function verifyRefresh(token: string): RefreshClaims {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshClaims;
  if (decoded.scope !== 'refresh') throw new Error('Invalid scope');
  return decoded;
}

export function signPending2FA(c: Omit<Pending2FAClaims, 'scope'>): string {
  return jwt.sign({ ...c, scope: '2fa_pending' }, env.JWT_PENDING2FA_SECRET, {
    expiresIn: PENDING2FA_TTL,
  });
}
export function verifyPending2FA(token: string): Pending2FAClaims {
  const decoded = jwt.verify(token, env.JWT_PENDING2FA_SECRET) as Pending2FAClaims;
  if (decoded.scope !== '2fa_pending') throw new Error('Invalid scope');
  return decoded;
}
