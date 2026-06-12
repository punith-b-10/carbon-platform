import type { Response, NextFunction } from 'express';
import { getDatabase, dbAll } from '../db/database';
import type { AuthenticatedRequest } from '../middleware/auth';
import type { Badge } from '../types';

export function getAllBadges(_req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const badges = dbAll<Badge>(db, 'SELECT * FROM badges ORDER BY condition_value ASC');
    res.json({ success: true, data: { badges } });
  } catch (err) { next(err); }
}

export function getUserBadges(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const earned = dbAll<Badge & { badge_id: string; earned_at: string }>(db, `
      SELECT ub.id, ub.badge_id, ub.earned_at, b.slug, b.name, b.description, b.icon, b.color, b.condition_type, b.condition_value, b.points_required
      FROM user_badges ub JOIN badges b ON ub.badge_id=b.id WHERE ub.user_id=? ORDER BY ub.earned_at DESC
    `, userId);
    const all = dbAll<Badge>(db, 'SELECT * FROM badges ORDER BY condition_value ASC');
    const earnedIds = new Set(earned.map(e => e.badge_id));
    const result = all.map(badge => ({
      ...badge,
      earned: earnedIds.has(badge.id),
      earned_at: earned.find(e => e.badge_id === badge.id)?.earned_at ?? null,
    }));
    res.json({ success: true, data: { badges: result } });
  } catch (err) { next(err); }
}
