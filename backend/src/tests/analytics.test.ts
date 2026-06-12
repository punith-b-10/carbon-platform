import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { getDatabase } from '../db/database';

function clearAll() {
  const db = getDatabase();
  db.prepare('DELETE FROM emission_logs').run();
  db.prepare('DELETE FROM user_badges').run();
  db.prepare('DELETE FROM users').run();
}

async function createUserAndGetToken() {
  const res = await request(app).post('/api/auth/register').send({
    email: `analytics-${Date.now()}@example.com`,
    password: 'Password1',
    name: 'Analytics User',
  });
  return res.body.data.token as string;
}

describe('GET /api/analytics/dashboard', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    token = await createUserAndGetToken();
  });

  it('returns dashboard stats for new user', async () => {
    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const { stats } = res.body.data;
    expect(stats.total_co2_kg).toBe(0);
    expect(stats.weekly_co2_kg).toBe(0);
    expect(stats.monthly_co2_kg).toBe(0);
    expect(stats.goal_monthly_kg).toBeGreaterThan(0);
  });

  it('returns non-zero stats after logging', async () => {
    await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'transportation', activity: 'car', value: 100, unit: 'km', co2_kg: 21 });

    const res = await request(app)
      .get('/api/analytics/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.body.data.stats.total_co2_kg).toBe(21);
    expect(res.body.data.stats.monthly_co2_kg).toBe(21);
    expect(res.body.data.stats.weekly_co2_kg).toBe(21);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/analytics/dashboard');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/analytics/weekly', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    token = await createUserAndGetToken();
  });

  it('returns 7 days of chart data', async () => {
    const res = await request(app)
      .get('/api/analytics/weekly')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.chart).toHaveLength(7);
    expect(res.body.data.chart[0]).toHaveProperty('date');
    expect(res.body.data.chart[0]).toHaveProperty('co2_kg');
  });
});

describe('GET /api/analytics/monthly', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    token = await createUserAndGetToken();
  });

  it('returns monthly chart data', async () => {
    const res = await request(app)
      .get('/api/analytics/monthly')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data.chart)).toBe(true);
  });
});
