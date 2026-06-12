import { initializeDatabaseAsync, closeDatabase } from '../db/database';

beforeAll(async () => {
  await initializeDatabaseAsync();
});

afterAll(() => {
  closeDatabase();
});
