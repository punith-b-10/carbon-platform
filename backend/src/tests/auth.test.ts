import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../app';
import { getDatabase } from '../db/database';

function clearUsers() {
  const db = getDatabase();
  db.prepare('DELETE FROM emission_logs').run();
  db.prepare('DELETE FROM user_badges').run();
  db.prepare('DELETE FROM user_recommendations').run();
  db.prepare('DELETE FROM users').run();
}

describe('POST /api/auth/register', () => {
  beforeEach(clearUsers);

  it('registers a new user with valid data', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'test@example.com',
      password: 'Password1',
      name: 'Test User',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('rejects duplicate email', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'dupe@example.com',
      password: 'Password1',
      name: 'User One',
    });
    const res = await request(app).post('/api/auth/register').send({
      email: 'dupe@example.com',
      password: 'Password1',
      name: 'User Two',
    });
    expect(res.status).toBe(409);
  });

  it('rejects weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'weak@example.com',
      password: 'short',
      name: 'User',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: 'Password1',
      name: 'User',
    });
    expect(res.status).toBe(400);
  });

  it('rejects short name', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'valid@example.com',
      password: 'Password1',
      name: 'A',
    });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    clearUsers();
    await request(app).post('/api/auth/register').send({
      email: 'login@example.com',
      password: 'Password1',
      name: 'Login User',
    });
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'Password1',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('login@example.com');
  });

  it('rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'WrongPass1',
    });
    expect(res.status).toBe(401);
  });

  it('rejects unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'Password1',
    });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  let token: string;

  beforeEach(async () => {
    clearUsers();
    const res = await request(app).post('/api/auth/register').send({
      email: 'me@example.com',
      password: 'Password1',
      name: 'Me User',
    });
    token = res.body.data.token;
  });

  it('returns current user with valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('me@example.com');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 401 with invalid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.token.here');
    expect(res.status).toBe(401);
  });
});
