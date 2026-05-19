import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import mysql from 'mysql2/promise';
import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import {
  users,
  clients,
  inventories,
  inventoryMovements,
  services,
  attendances,
  cashCuts,
  payments,
} from '@housefix/db-schema';

const __dirname = dirname(fileURLToPath(import.meta.url));
loadEnv({ path: resolve(__dirname, '../../.env') });

const ROLE_MAP: Record<number, 'manager' | 'employee'> = { 1: 'manager', 2: 'employee' };

const skipped: Array<{ table: string; id: number; reason: string; row: unknown }> = [];

function bool(v: unknown): boolean { return v === 1 || v === true || v === '1'; }
function toDate(v: unknown): Date | null { return v ? new Date(v as string) : null; }
function toDateReq(v: unknown): Date {
  if (!v) throw new Error('Required date missing');
  return new Date(v as string);
}

async function main() {
  const my = await mysql.createConnection({
    host: process.env.SOURCE_MYSQL_HOST,
    port: Number(process.env.SOURCE_MYSQL_PORT ?? 3306),
    user: process.env.SOURCE_MYSQL_USER,
    password: process.env.SOURCE_MYSQL_PASSWORD || undefined,
    database: process.env.SOURCE_MYSQL_DB,
  });
  const pgPool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pgPool);

  console.log('[etl] truncating target tables…');
  await db.execute(sql`
    TRUNCATE TABLE
      attendances, cash_cuts, payments,
      inventory_movements, services,
      inventories, clients, users
    RESTART IDENTITY CASCADE
  `);

  console.log('[etl] migrating users…');
  const [userRows] = await my.query<mysql.RowDataPacket[]>('SELECT * FROM users ORDER BY id');
  for (const u of userRows) {
    const role = ROLE_MAP[Number(u.role_id)];
    if (!role) { skipped.push({ table: 'users', id: u.id, reason: `unknown role_id=${u.role_id}`, row: u }); continue; }
    await db.insert(users).values({
      id: Number(u.id),
      name: u.name,
      email: u.email,
      role,
      phone: u.phone,
      hourlyRate: u.hourly_rate?.toString() ?? '0.00',
      isActive: bool(u.is_active),
      emailVerifiedAt: toDate(u.email_verified_at),
      password: u.password,
      rememberToken: u.remember_token,
      twoFactorCodeHash: u.two_factor_code,
      twoFactorExpiresAt: toDate(u.two_factor_expires_at),
      createdAt: toDate(u.created_at) ?? new Date(),
      updatedAt: toDate(u.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating clients…');
  const [clientRows] = await my.query<mysql.RowDataPacket[]>('SELECT * FROM clients ORDER BY id');
  for (const c of clientRows) {
    await db.insert(clients).values({
      id: Number(c.id),
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      createdAt: toDate(c.created_at) ?? new Date(),
      updatedAt: toDate(c.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating inventories…');
  const [invRows] = await my.query<mysql.RowDataPacket[]>('SELECT * FROM inventories ORDER BY id');
  for (const i of invRows) {
    await db.insert(inventories).values({
      id: Number(i.id),
      name: i.name,
      sku: i.sku,
      description: i.description,
      quantity: Number(i.quantity),
      minStock: i.min_stock != null ? Number(i.min_stock) : 5,
      price: i.price.toString(),
      buyPrice: i.buy_price?.toString() ?? '0.00',
      isActive: bool(i.is_active),
      imagePath: i.image_path,
      createdAt: toDate(i.created_at) ?? new Date(),
      updatedAt: toDate(i.updated_at) ?? new Date(),
    });
  }

  const [[fallback]] = await my.query<mysql.RowDataPacket[]>(
    `SELECT id FROM users WHERE role_id = 1 ORDER BY id LIMIT 1`,
  );
  const FALLBACK_USER = Number((fallback as any).id);
  console.log(`[etl] fallback user for orphan user_id remap: ${FALLBACK_USER}`);

  console.log('[etl] migrating services (remapping orphan user_id)…');
  const [svcRows] = await my.query<mysql.RowDataPacket[]>(
    `SELECT s.*, (u.id IS NULL) AS user_orphan
       FROM services s
       JOIN clients c ON c.id = s.client_id
       LEFT JOIN users u ON u.id = s.user_id
      ORDER BY s.id`,
  );
  for (const s of svcRows) {
    const userId = s.user_orphan ? FALLBACK_USER : Number(s.user_id);
    if (s.user_orphan) skipped.push({ table: 'services', id: s.id, reason: `remapped user_id ${s.user_id} → ${FALLBACK_USER}`, row: { id: s.id, user_id: s.user_id } });
    await db.insert(services).values({
      id: Number(s.id),
      clientId: Number(s.client_id),
      userId,
      deviceType: s.device_type,
      brandModel: s.brand_model,
      issueDescription: s.issue_description,
      diagnosis: s.diagnosis,
      status: s.status,
      laborCost: s.labor_cost?.toString() ?? '0.00',
      totalCost: s.total_cost?.toString() ?? '0.00',
      receivedDate: toDate(s.received_date),
      deliveredDate: toDate(s.delivered_date),
      createdAt: toDate(s.created_at) ?? new Date(),
      updatedAt: toDate(s.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating inventory_movements (remapping orphan user_id)…');
  const [mvRows] = await my.query<mysql.RowDataPacket[]>(
    `SELECT m.*, (u.id IS NULL) AS user_orphan
       FROM inventory_movements m
       JOIN inventories i ON i.id = m.inventory_id
       LEFT JOIN users u ON u.id = m.user_id
      ORDER BY m.id`,
  );
  for (const m of mvRows) {
    const userId = m.user_orphan ? FALLBACK_USER : Number(m.user_id);
    if (m.user_orphan) skipped.push({ table: 'inventory_movements', id: m.id, reason: `remapped user_id ${m.user_id} → ${FALLBACK_USER}`, row: { id: m.id, user_id: m.user_id } });
    await db.insert(inventoryMovements).values({
      id: Number(m.id),
      inventoryId: Number(m.inventory_id),
      userId,
      serviceId: m.service_id != null ? Number(m.service_id) : null,
      type: m.type,
      quantity: Number(m.quantity),
      priceAtTime: null,
      reason: m.reason,
      createdAt: toDate(m.created_at) ?? new Date(),
      updatedAt: toDate(m.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating attendances (remapping orphan user_id)…');
  const [attRows] = await my.query<mysql.RowDataPacket[]>(
    `SELECT a.*, (u.id IS NULL) AS user_orphan
       FROM attendances a LEFT JOIN users u ON u.id = a.user_id
      ORDER BY a.id`,
  );
  for (const a of attRows) {
    const userId = a.user_orphan ? FALLBACK_USER : Number(a.user_id);
    if (a.user_orphan) skipped.push({ table: 'attendances', id: a.id, reason: `remapped user_id ${a.user_id} → ${FALLBACK_USER}`, row: { id: a.id, user_id: a.user_id } });
    await db.insert(attendances).values({
      id: Number(a.id),
      userId,
      checkIn: toDateReq(a.check_in),
      checkOut: toDate(a.check_out),
      status: a.status ?? 'a_tiempo',
      createdAt: toDate(a.created_at) ?? new Date(),
      updatedAt: toDate(a.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating cash_cuts…');
  const [ccRows] = await my.query<mysql.RowDataPacket[]>(
    `SELECT c.* FROM cash_cuts c JOIN users u ON u.id = c.user_id ORDER BY c.id`,
  );
  for (const c of ccRows) {
    await db.insert(cashCuts).values({
      id: Number(c.id),
      userId: Number(c.user_id),
      salesAmount: c.sales_amount.toString(),
      expensesAmount: c.expenses_amount.toString(),
      expectedAmount: c.expected_amount.toString(),
      countedAmount: c.counted_amount.toString(),
      difference: c.difference.toString(),
      notes: c.notes,
      createdAt: toDate(c.created_at) ?? new Date(),
      updatedAt: toDate(c.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] migrating payments…');
  const [payRows] = await my.query<mysql.RowDataPacket[]>(
    `SELECT p.* FROM payments p JOIN users u ON u.id = p.user_id ORDER BY p.id`,
  );
  for (const p of payRows) {
    await db.insert(payments).values({
      id: Number(p.id),
      userId: Number(p.user_id),
      amount: p.amount.toString(),
      type: p.type,
      notes: p.notes,
      paymentDate: p.payment_date instanceof Date
        ? p.payment_date.toISOString().slice(0, 10)
        : String(p.payment_date).slice(0, 10),
      createdAt: toDate(p.created_at) ?? new Date(),
      updatedAt: toDate(p.updated_at) ?? new Date(),
    });
  }

  console.log('[etl] resetting sequences to MAX(id)+1…');
  for (const table of ['users', 'clients', 'inventories', 'services', 'inventory_movements', 'attendances', 'cash_cuts', 'payments']) {
    await db.execute(sql.raw(
      `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1));`,
    ));
  }

  if (skipped.length) {
    const csv = [
      'table,id,reason',
      ...skipped.map((s) => `${s.table},${s.id},"${s.reason.replace(/"/g, '""')}"`),
    ].join('\n');
    writeFileSync(resolve(__dirname, 'etl-skipped.csv'), csv);
    console.log(`[etl] WROTE ${skipped.length} skipped rows → etl-skipped.csv`);
  } else {
    console.log('[etl] no rows skipped');
  }

  await my.end();
  await pgPool.end();
  console.log('[etl] done');
}

main().catch((e) => {
  console.error('[etl] failed:', e);
  process.exit(1);
});
