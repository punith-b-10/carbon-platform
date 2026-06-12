import type { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase, dbGet, dbAll, dbRun } from '../db/database';
import { createError } from '../middleware/errorHandler';
import type { AuthenticatedRequest } from '../middleware/auth';
import type { Recommendation } from '../types';

export function getRecommendations(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const topCats = dbAll<{ category: string; total: number }>(db,
      `SELECT category, SUM(co2_kg) as total FROM emission_logs WHERE user_id=? AND logged_at>=date('now','-30 days') GROUP BY category ORDER BY total DESC`, userId);
    const recs = dbAll<Recommendation & { user_status: string | null; user_rec_id: string | null }>(db, `
      SELECT r.*, ur.status as user_status, ur.id as user_rec_id
      FROM recommendations r
      LEFT JOIN user_recommendations ur ON r.id=ur.recommendation_id AND ur.user_id=?
      WHERE ur.status IS NULL OR ur.status != 'dismissed'
      ORDER BY r.environmental_score DESC, r.potential_co2_savings_kg DESC
    `, userId);

    const topCatNames = topCats.map(c => c.category);
    const sorted = [...recs].sort((a, b) => {
      const ai = topCatNames.indexOf(a.category), bi = topCatNames.indexOf(b.category);
      if (ai !== -1 && bi === -1) return -1;
      if (ai === -1 && bi !== -1) return 1;
      return b.environmental_score - a.environmental_score;
    });

    res.json({ success: true, data: { recommendations: sorted.map(r => ({ ...r, tags: JSON.parse(r.tags as unknown as string), user_status: r.user_status ?? 'pending' })) } });
  } catch (err) { next(err); }
}

export function updateRecommendationStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const { id } = req.params;
    const { status } = req.body;
    const rec = dbGet(db, 'SELECT id FROM recommendations WHERE id=?', id);
    if (!rec) return next(createError('Recommendation not found', 404));
    const existing = dbGet(db, 'SELECT id FROM user_recommendations WHERE user_id=? AND recommendation_id=?', userId, id);
    if (existing) dbRun(db, "UPDATE user_recommendations SET status=?, updated_at=datetime('now') WHERE user_id=? AND recommendation_id=?", status, userId, id);
    else dbRun(db, 'INSERT INTO user_recommendations (id, user_id, recommendation_id, status) VALUES (?,?,?,?)', uuidv4(), userId, id, status);
    if (status === 'completed') dbRun(db, "UPDATE users SET points=points+50, updated_at=datetime('now') WHERE id=?", userId);
    res.json({ success: true, message: `Recommendation marked as ${status}` });
  } catch (err) { next(err); }
}
