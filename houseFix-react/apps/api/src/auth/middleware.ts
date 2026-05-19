import type { Request, Response, NextFunction } from 'express';
import { verifyAccess, type AccessClaims } from './jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: AccessClaims;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthenticated' });
    return;
  }
  try {
    req.user = verifyAccess(header.slice(7));
    next();
  } catch {
    res.status(401).json({ error: 'Unauthenticated' });
  }
}

export function requireRole(role: 'manager' | 'employee') {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    next();
  };
}
