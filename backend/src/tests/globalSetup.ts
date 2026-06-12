export function setup() {
  process.env['NODE_ENV'] = 'test';
  process.env['JWT_SECRET'] = 'test-secret-that-is-at-least-32-characters-long';
  process.env['JWT_EXPIRES_IN'] = '1h';
  process.env['BCRYPT_ROUNDS'] = '1';
  process.env['FRONTEND_URL'] = 'http://localhost:5173';
  process.env['DATABASE_PATH'] = ':memory:';
  process.env['PORT'] = '3002';
}
