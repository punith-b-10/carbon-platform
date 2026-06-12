import { z } from 'zod';

// Load dotenv only outside tests (tests set env vars directly)
if (process.env['NODE_ENV'] !== 'test') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('dotenv').config();
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  DATABASE_PATH: z.string().default('./data/ecotrack.db'),
  BCRYPT_ROUNDS: z.coerce.number().min(1).max(14).default(12),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
});

function parseEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:', result.error.flatten().fieldErrors);
    if (process.env['NODE_ENV'] !== 'test') process.exit(1);
    throw new Error('Invalid env: ' + JSON.stringify(result.error.flatten().fieldErrors));
  }
  return result.data;
}

export const env = parseEnv();
export type Env = typeof env;
