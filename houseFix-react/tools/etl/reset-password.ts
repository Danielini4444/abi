import { config as loadEnv } from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, '../../.env') });

const [, , userIdArg, plain] = process.argv;
if (!userIdArg || !plain) {
  console.error('Usage: tsx reset-password.ts <user_id> <new_password>');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = await bcrypt.hash(plain, 10);
const { rowCount } = await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hash, Number(userIdArg)]);
console.log(`updated ${rowCount} row(s); new hash: ${hash}`);
await pool.end();
