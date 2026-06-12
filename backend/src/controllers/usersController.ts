import type { Response, NextFunction } from 'express';
import { getDatabase, dbGet, dbRun } from '../db/database';
import { createError } from '../middleware/errorHandler';
import type { AuthenticatedRequest } from '../middleware/auth';
import type { User, UserPublic } from '../types';

function toPublicUser(u: User): UserPublic {
  return { id: u.id, email: u.email, name: u.name, avatar_color: u.avatar_color, points: u.points, streak_days: u.streak_days, sustainability_score: u.sustainability_score, goal_monthly_kg: u.goal_monthly_kg, created_at: u.created_at };
}

export function getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const user = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', req.userId!);
    if (!user) return next(createError('User not found', 404));
    res.json({ success: true, data: { user: toPublicUser(user) } });
  } catch (err) { next(err); }
}

export function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const { name, goal_monthly_kg, avatar_color } = req.body;
    const sets: string[] = [];
    const vals: unknown[] = [];
    if (name !== undefined) { sets.push('name=?'); vals.push(name); }
    if (goal_monthly_kg !== undefined) { sets.push('goal_monthly_kg=?'); vals.push(goal_monthly_kg); }
    if (avatar_color !== undefined) { sets.push('avatar_color=?'); vals.push(avatar_color); }
    if (sets.length === 0) { res.status(400).json({ success: false, error: 'No fields to update' }); return; }
    sets.push("updated_at=datetime('now')");
    vals.push(req.userId!);
    dbRun(db, `UPDATE users SET ${sets.join(',')} WHERE id=?`, ...vals);
    const user = dbGet<User>(db, 'SELECT * FROM users WHERE id=?', req.userId!)!;
    res.json({ success: true, data: { user: toPublicUser(user) } });
  } catch (err) { next(err); }
}
