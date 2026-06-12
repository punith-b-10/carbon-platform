import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { getDatabase } from '../db/database';

function clearAll() {
  const db = getDatabase();
  db.prepare('DELETE FROM emission_logs').run();
  db.prepare('DELETE FROM user_badges').run();
  db.prepare('DELETE FROM user_recommendations').run();
  db.prepare('DELETE FROM users').run();
}

async function createUserAndGetToken(): Promise<{ token: string; userId: string }> {
  const res = await request(app).post('/api/auth/register').send({
    email: `user-${Date.now()}@example.com`,
    password: 'Password1',
    name: 'Test User',
  });
  return { token: res.body.data.token, userId: res.body.data.user.id };
}

describe('POST /api/emissions', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    ({ token } = await createUserAndGetToken());
  });

  it('creates a transportation emission log', async () => {
    const res = await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category: 'transportation',
        activity: 'car',
        value: 50,
        unit: 'km',
        co2_kg: 10.5,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.log.category).toBe('transportation');
    expect(res.body.data.log.co2_kg).toBe(10.5);
  });

  it('creates a food emission log', async () => {
    const res = await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category: 'food',
        activity: 'meat_heavy',
        value: 1,
        unit: 'days',
        co2_kg: 7.19,
      });
    expect(res.status).toBe(201);
    expect(res.body.data.log.category).toBe('food');
  });

  it('rejects invalid category', async () => {
    const res = await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category: 'invalid_category',
        activity: 'car',
        value: 50,
        unit: 'km',
        co2_kg: 10.5,
      });
    expect(res.status).toBe(400);
  });

  it('rejects negative value', async () => {
    const res = await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category: 'transportation',
        activity: 'car',
        value: -10,
        unit: 'km',
        co2_kg: 2.1,
      });
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/emissions').send({
      category: 'transportation',
      activity: 'car',
      value: 50,
      unit: 'km',
      co2_kg: 10.5,
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/emissions', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    ({ token } = await createUserAndGetToken());
    // Add some logs
    await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'transportation', activity: 'car', value: 50, unit: 'km', co2_kg: 10.5 });
    await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'food', activity: 'vegan', value: 1, unit: 'days', co2_kg: 1.5 });
  });

  it('returns emission logs', async () => {
    const res = await request(app)
      .get('/api/emissions')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(2);
    expect(res.body.data.total).toBe(2);
  });

  it('filters by category', async () => {
    const res = await request(app)
      .get('/api/emissions?category=food')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].category).toBe('food');
  });
});

describe('DELETE /api/emissions/:id', () => {
  let token: string;

  beforeEach(async () => {
    clearAll();
    ({ token } = await createUserAndGetToken());
  });

  it('deletes own log', async () => {
    const create = await request(app)
      .post('/api/emissions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category: 'energy', activity: 'electricity', value: 100, unit: 'kWh', co2_kg: 23.3 });
    const logId = create.body.data.log.id;

    const res = await request(app)
      .delete(`/api/emissions/${logId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it('returns 404 for nonexistent log', async () => {
    const res = await request(app)
      .delete('/api/emissions/nonexistent-id')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
