import app from './app';
import { initializeDatabaseAsync } from './db/database';
import { env } from './config/env';

async function start(): Promise<void> {
  try {
    await initializeDatabaseAsync();
    app.listen(env.PORT, () => {
      console.log(`🌿 EcoTrack API running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
