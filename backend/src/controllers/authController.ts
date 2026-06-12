import type { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase, dbGet, dbRun } from '../db/database';
import { signToken } from '../utils/jwt';
import { env } from '../config/env';
import { createError } from '../middleware/errorHandler';
import type { User, UserPublic } from '../types';

function toPublicUser(u: User): UserPublic {
  return { id: u.id, email: u.email, name: u.name, avatar_color: u.avatar_color, points: u.points, streak_days: u.streak_days, sustainability_score: u.sustainability_score, goal_monthly_kg: u.goal_monthly_kg, created_at: u.created_at };
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, name } = req.body as { email: string; password: string; name: string };
    const db = getDatabase();
    const existing = dbGet<{ id: string }>(db, 'SELECT id FROM users WHERE email = ?', email);
    if (existing) { next(createError('Email already registered', 409)); return; }

    const password_hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    const id = uuidv4();
    const colors = ['#16A34A', '#0EA5E9', '#F59E0B', '#8B5CF6', '#EC4899'];
    const avatar_color = colors[Math.floor(Math.random() * colors.length)];

    dbRun(db, 'INSERT INTO users (id, email, password_hash, name, avatar_color) VALUES (?, ?, ?, ?, ?)', id, email, password_hash, name, avatar_color);
    const user = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', id)!;
    const token = signToken({ userId: user.id, email: user.email });
    res.status(201).json({ success: true, data: { user: toPublicUser(user), token } });
  } catch (err) { next(err); }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const db = getDatabase();
    const user = dbGet<User>(db, 'SELECT * FROM users WHERE email = ?', email);
    if (!user) { next(createError('Invalid email or password', 401)); return; }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) { next(createError('Invalid email or password', 401)); return; }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    const lastLog = user.last_log_date?.split('T')[0];
    let streak = user.streak_days;
    if (lastLog === yesterday) streak += 1;
    else if (lastLog !== today) streak = 0;

    dbRun(db, "UPDATE users SET streak_days=?, updated_at=datetime('now') WHERE id=?", streak, user.id);
    const updatedUser = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', user.id)!;
    const token = signToken({ userId: user.id, email: user.email });
    res.json({ success: true, data: { user: toPublicUser(updatedUser), token } });
  } catch (err) { next(err); }
}

export function getMe(req: Request, res: Response): void {
  const user = (req as Request & { user: User }).user;
  res.json({ success: true, data: { user: toPublicUser(user) } });
}
