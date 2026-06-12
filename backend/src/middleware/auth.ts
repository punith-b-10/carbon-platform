import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { getDatabase, dbGet } from '../db/database';
import type { User } from '../types';

export interface AuthenticatedRequest extends Request {
  user?: User;
  userId?: string;
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = verifyToken(token);
    const db = getDatabase();
    const user = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', payload.userId);
    if (!user) { res.status(401).json({ success: false, error: 'User not found' }); return; }
    req.user = user;
    req.userId = user.id;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}
