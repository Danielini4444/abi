import { defineConfig } from 'drizzle-kit';
import { config as loadEnv } from 'dotenv';
loadEnv({ path: '../../.env' });

export default defineConfig({
  dialect: 'postgresql',
  schema: '../../packages/db-schema/src/**/*.ts',
  out: './migrations',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  verbose: true,
  strict: true,
});
