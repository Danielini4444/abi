import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@housefix/db-schema';
import { env } from '../env.js';

const pool = new pg.Pool({ connectionString: env.DATABASE_URL });

export const db = drizzle(pool, { schema });
export type DB = typeof db;
export { pool };
