import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import pg from 'pg';

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, '../../.env') });

const TABLES = ['users', 'clients', 'inventories', 'inventory_movements', 'services', 'attendances', 'cash_cuts', 'payments'];

async function main() {
  const my = await mysql.createConnection({
    host: process.env.SOURCE_MYSQL_HOST,
    port: Number(process.env.SOURCE_MYSQL_PORT ?? 3306),
    user: process.env.SOURCE_MYSQL_USER,
    password: process.env.SOURCE_MYSQL_PASSWORD || undefined,
    database: process.env.SOURCE_MYSQL_DB,
  });
  const pgPool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

  console.log('| table                | mysql | postgres | diff |');
  console.log('|----------------------|-------|----------|------|');
  for (const t of TABLES) {
    const [[my_]] = (await my.query<mysql.RowDataPacket[]>(`SELECT COUNT(*) c FROM ${t}`)) as any;
    const { rows: [pg_] } = await pgPool.query(`SELECT COUNT(*)::int c FROM ${t}`);
    const diff = Number(my_.c) - Number(pg_.c);
    console.log(`| ${t.padEnd(20)} | ${String(my_.c).padStart(5)} | ${String(pg_.c).padStart(8)} | ${String(diff).padStart(4)} |`);
  }

  await my.end();
  await pgPool.end();
}

main().catch((e) => { console.error(e); process.exit(1); });
