import type { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase, dbGet, dbAll, dbRun } from '../db/database';
import { calculateSustainabilityScore } from '../utils/carbonCalculator';
import { createError } from '../middleware/errorHandler';
import type { AuthenticatedRequest } from '../middleware/auth';
import type { EmissionLog, User } from '../types';

export async function createEmissionLog(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const { category, activity, value, unit, co2_kg, notes, logged_at } = req.body;
    const id = uuidv4();
    const loggedAt = logged_at ?? new Date().toISOString();

    dbRun(db, `INSERT INTO emission_logs (id, user_id, category, activity, value, unit, co2_kg, notes, logged_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, userId, category, activity, value, unit, co2_kg, notes ?? null, loggedAt);

    const user = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', userId)!;
    
    const lastLog = user.last_log_date?.split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let streak = user.streak_days;
    if (lastLog === yesterday) streak += 1;
    else if (!lastLog) streak = 1;

    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const monthlyResult = dbGet<{ total: number }>(db,
      `SELECT COALESCE(SUM(co2_kg), 0) as total FROM emission_logs WHERE user_id = ? AND logged_at >= ?`,
      userId, thirtyDaysAgo);
    const score = calculateSustainabilityScore(monthlyResult?.total ?? 0);
    const newPoints = user.points + 10;

    dbRun(db, `UPDATE users SET streak_days=?, last_log_date=?, sustainability_score=?, points=?, updated_at=datetime('now') WHERE id=?`,
      streak, loggedAt, score, newPoints, userId);

    checkAndAwardBadges(userId, db);

    const log = dbGet<EmissionLog>(db, 'SELECT * FROM emission_logs WHERE id = ?', id)!;
    res.status(201).json({ success: true, data: { log } });
  } catch (err) { next(err); }
}

export function getEmissionLogs(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const { page = 1, limit = 20, category, startDate, endDate } = req.query;
    const pageNum = parseInt(String(page), 10);
    const limitNum = Math.min(parseInt(String(limit), 10), 100);
    const offset = (pageNum - 1) * limitNum;

    let where = 'WHERE user_id = ?';
    const params: unknown[] = [userId];
    if (category) { where += ' AND category = ?'; params.push(category); }
    if (startDate) { where += ' AND logged_at >= ?'; params.push(startDate); }
    if (endDate) { where += ' AND logged_at <= ?'; params.push(endDate); }

    const countRow = dbGet<{ count: number }>(db, `SELECT COUNT(*) as count FROM emission_logs ${where}`, ...params);
    const total = countRow?.count ?? 0;
    const items = dbAll<EmissionLog>(db, `SELECT * FROM emission_logs ${where} ORDER BY logged_at DESC LIMIT ? OFFSET ?`, ...params, limitNum, offset);

    res.json({ success: true, data: { items, total, page: pageNum, limit: limitNum, hasMore: offset + items.length < total } });
  } catch (err) { next(err); }
}

export function deleteEmissionLog(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const { id } = req.params;
    const log = dbGet(db, 'SELECT id FROM emission_logs WHERE id = ? AND user_id = ?', id, userId);
    if (!log) return next(createError('Log not found', 404));
    dbRun(db, 'DELETE FROM emission_logs WHERE id = ?', id);
    res.json({ success: true, message: 'Log deleted' });
  } catch (err) { next(err); }
}

function checkAndAwardBadges(userId: string, db: ReturnType<typeof getDatabase>): void {
  const user = dbGet<User>(db, 'SELECT * FROM users WHERE id = ?', userId)!;
  const badges = dbAll<{ id: string; condition_type: string; condition_value: number }>(db, 'SELECT * FROM badges');
  const logCount = (dbGet<{ count: number }>(db, 'SELECT COUNT(*) as count FROM emission_logs WHERE user_id = ?', userId)?.count) ?? 0;

  const thisMonthStart = new Date(); thisMonthStart.setDate(1); thisMonthStart.setHours(0, 0, 0, 0);
  const lastMonthStart = new Date(thisMonthStart); lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);

  const thisMonthCO2 = dbGet<{ total: number }>(db, `SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=? AND logged_at>=?`, userId, thisMonthStart.toISOString())?.total ?? 0;
  const lastMonthCO2 = dbGet<{ total: number }>(db, `SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=? AND logged_at>=? AND logged_at<?`, userId, lastMonthStart.toISOString(), thisMonthStart.toISOString())?.total ?? 0;
  const reductionPercent = lastMonthCO2 > 0 ? ((lastMonthCO2 - thisMonthCO2) / lastMonthCO2) * 100 : 0;

  for (const badge of badges) {
    const already = dbGet(db, 'SELECT id FROM user_badges WHERE user_id=? AND badge_id=?', userId, badge.id);
    if (already) continue;
    let earned = false;
    if (badge.condition_type === 'first_log') earned = logCount >= badge.condition_value;
    else if (badge.condition_type === 'streak_days') earned = user.streak_days >= badge.condition_value;
    else if (badge.condition_type === 'reduction_percent') earned = reductionPercent >= badge.condition_value;
    if (earned) dbRun(db, 'INSERT INTO user_badges (id, user_id, badge_id) VALUES (?, ?, ?)', uuidv4(), userId, badge.id);
  }
}
