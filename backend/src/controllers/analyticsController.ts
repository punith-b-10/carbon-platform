import type { Response, NextFunction } from 'express';
import { getDatabase, dbGet, dbAll } from '../db/database';

import type { AuthenticatedRequest } from '../middleware/auth';
import type { User, DashboardStats, ChartDataPoint, CategoryBreakdown } from '../types';

export function getDashboardStats(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;
    const user = req.user as User;
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString();
    const monthAgo = new Date(now.getTime() - 30 * 86400000).toISOString();
    const twoMonthsAgo = new Date(now.getTime() - 60 * 86400000).toISOString();

    const total = dbGet<{ total: number }>(db, 'SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=?', userId)?.total ?? 0;
    const weekly = dbGet<{ total: number }>(db, 'SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=? AND logged_at>=?', userId, weekAgo)?.total ?? 0;
    const monthly = dbGet<{ total: number }>(db, 'SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=? AND logged_at>=?', userId, monthAgo)?.total ?? 0;
    const prevMonth = dbGet<{ total: number }>(db, 'SELECT COALESCE(SUM(co2_kg),0) as total FROM emission_logs WHERE user_id=? AND logged_at>=? AND logged_at<?', userId, twoMonthsAgo, monthAgo)?.total ?? 0;

    const categoryRows = dbAll<{ category: string; co2_kg: number; count: number }>(db,
      `SELECT category, COALESCE(SUM(co2_kg),0) as co2_kg, COUNT(*) as count FROM emission_logs WHERE user_id=? AND logged_at>=? GROUP BY category`,
      userId, monthAgo);

    const categoryBreakdown: CategoryBreakdown[] = categoryRows.map(row => ({
      category: row.category,
      co2_kg: Math.round(row.co2_kg * 100) / 100,
      percentage: monthly > 0 ? Math.round((row.co2_kg / monthly) * 100) : 0,
      count: row.count,
    }));

    const daysResult = dbGet<{ days: number }>(db, 'SELECT COUNT(DISTINCT DATE(logged_at)) as days FROM emission_logs WHERE user_id=?', userId);
    const days = daysResult?.days ?? 0;
    const dailyAvg = days > 0 ? Math.round((total / days) * 100) / 100 : 0;
    const reductionVsLastMonth = prevMonth > 0 ? Math.round(((prevMonth - monthly) / prevMonth) * 100) : 0;
    const goalProgress = user.goal_monthly_kg > 0 ? Math.min(100, Math.round((monthly / user.goal_monthly_kg) * 100)) : 0;

    const stats: DashboardStats = {
      total_co2_kg: Math.round(total * 100) / 100,
      weekly_co2_kg: Math.round(weekly * 100) / 100,
      monthly_co2_kg: Math.round(monthly * 100) / 100,
      daily_average_kg: dailyAvg,
      sustainability_score: user.sustainability_score,
      streak_days: user.streak_days,
      points: user.points,
      goal_monthly_kg: user.goal_monthly_kg,
      goal_progress_percent: goalProgress,
      reduction_vs_last_month: reductionVsLastMonth,
      category_breakdown: categoryBreakdown,
    };

    res.json({ success: true, data: { stats } });
  } catch (err) { next(err); }
}

export function getWeeklyChart(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;

    const rows = dbAll<ChartDataPoint & { date: string }>(db, `
      SELECT DATE(logged_at) as date,
        COALESCE(SUM(co2_kg),0) as co2_kg,
        COALESCE(SUM(CASE WHEN category='transportation' THEN co2_kg ELSE 0 END),0) as transportation,
        COALESCE(SUM(CASE WHEN category='energy' THEN co2_kg ELSE 0 END),0) as energy,
        COALESCE(SUM(CASE WHEN category='food' THEN co2_kg ELSE 0 END),0) as food,
        COALESCE(SUM(CASE WHEN category='shopping' THEN co2_kg ELSE 0 END),0) as shopping
      FROM emission_logs
      WHERE user_id=? AND logged_at >= date('now','-7 days')
      GROUP BY DATE(logged_at)
      ORDER BY date ASC
    `, userId);

    const result: ChartDataPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const existing = rows.find(r => r.date === dateStr);
      result.push(existing ?? { date: dateStr, co2_kg: 0, transportation: 0, energy: 0, food: 0, shopping: 0 });
    }

    res.json({ success: true, data: { chart: result } });
  } catch (err) { next(err); }
}

export function getMonthlyChart(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  try {
    const db = getDatabase();
    const userId = req.userId!;

    const rows = dbAll(db, `
      SELECT strftime('%Y-%m', logged_at) as month,
        COALESCE(SUM(co2_kg),0) as co2_kg,
        COALESCE(SUM(CASE WHEN category='transportation' THEN co2_kg ELSE 0 END),0) as transportation,
        COALESCE(SUM(CASE WHEN category='energy' THEN co2_kg ELSE 0 END),0) as energy,
        COALESCE(SUM(CASE WHEN category='food' THEN co2_kg ELSE 0 END),0) as food,
        COALESCE(SUM(CASE WHEN category='shopping' THEN co2_kg ELSE 0 END),0) as shopping
      FROM emission_logs
      WHERE user_id=? AND logged_at >= date('now','-12 months')
      GROUP BY strftime('%Y-%m', logged_at)
      ORDER BY month ASC
    `, userId);

    res.json({ success: true, data: { chart: rows } });
  } catch (err) { next(err); }
}
