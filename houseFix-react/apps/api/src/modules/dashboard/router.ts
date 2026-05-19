import { Router } from 'express';
import { sql, eq, and, gte, lt, lte, desc, isNull } from 'drizzle-orm';
import { inventories, inventoryMovements, users, attendances } from '@housefix/db-schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';

const router = Router();
router.use(requireAuth);

function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function startOfTomorrow() { const x = startOfDay(); x.setDate(x.getDate() + 1); return x; }

router.get('/', async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const today = startOfDay(); const tomorrow = startOfTomorrow();

  const [salesToday] = await db.select({ count: sql<number>`COUNT(*)::int`.as('count') })
    .from(inventoryMovements)
    .where(and(
      eq(inventoryMovements.type, 'salida'),
      gte(inventoryMovements.createdAt, today),
      lt(inventoryMovements.createdAt, tomorrow),
    ));

  // FIXED income math: quantity × price_at_time (not current price)
  const [income] = await db.select({
    total: sql<string>`COALESCE(SUM(quantity * COALESCE(price_at_time, 0))::numeric(10,2), 0)`.as('total'),
  }).from(inventoryMovements)
    .where(and(
      eq(inventoryMovements.type, 'salida'),
      gte(inventoryMovements.createdAt, today),
      lt(inventoryMovements.createdAt, tomorrow),
    ));

  const [lowStock] = await db.select({ count: sql<number>`COUNT(*)::int`.as('count') })
    .from(inventories)
    .where(and(eq(inventories.isActive, true), lte(inventories.quantity, sql`COALESCE(min_stock, 5)`)));

  const [activeStaff] = await db.select({ count: sql<number>`COUNT(*)::int`.as('count') })
    .from(attendances)
    .where(and(
      gte(attendances.checkIn, today),
      lt(attendances.checkIn, tomorrow),
      isNull(attendances.checkOut),
    ));

  const [totalStaff] = await db.select({ count: sql<number>`COUNT(*)::int`.as('count') })
    .from(users).where(eq(users.role, 'employee'));

  const recent = await db.select({
    quantity: inventoryMovements.quantity,
    price_at_time: inventoryMovements.priceAtTime,
    created_at: inventoryMovements.createdAt,
    product_name: inventories.name,
    user_name: users.name,
  })
    .from(inventoryMovements)
    .innerJoin(inventories, eq(inventoryMovements.inventoryId, inventories.id))
    .innerJoin(users, eq(inventoryMovements.userId, users.id))
    .where(eq(inventoryMovements.type, 'salida'))
    .orderBy(desc(inventoryMovements.createdAt))
    .limit(5);

  res.json({
    sales_today_count: salesToday.count,
    income_today: income.total,
    low_stock: lowStock.count,
    active_staff: activeStaff.count,
    total_staff: totalStaff.count,
    recent_activity: recent.map((r) => ({
      product: r.product_name,
      quantity: r.quantity,
      seller: r.user_name,
      created_at: r.created_at.toISOString(),
    })),
  });
});

export default router;
