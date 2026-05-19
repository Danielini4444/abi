import { Router } from 'express';
import { eq, and, gte, lt, sql, desc } from 'drizzle-orm';
import { cashCuts, inventoryMovements, users } from '@housefix/db-schema';
import { cashCutCreateRequest } from '@housefix/schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();
router.use(requireAuth);

function startOfDay() { const x = new Date(); x.setHours(0,0,0,0); return x; }
function startOfTomorrow() { const x = startOfDay(); x.setDate(x.getDate() + 1); return x; }

async function salesToday(): Promise<string> {
  const [row] = await db.select({
    total: sql<string>`COALESCE(SUM(quantity * COALESCE(price_at_time, 0))::numeric(10,2), 0)`.as('total'),
  }).from(inventoryMovements)
    .where(and(
      eq(inventoryMovements.type, 'salida'),
      gte(inventoryMovements.createdAt, startOfDay()),
      lt(inventoryMovements.createdAt, startOfTomorrow()),
    ));
  return row.total;
}

router.get('/today-sales', async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  res.json({ sales_today: await salesToday() });
});

router.get('/', async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const page = Math.max(1, Number(req.query.page ?? 1));
  const perPage = 15;

  const rows = await db.select({
    id: cashCuts.id,
    sales_amount: cashCuts.salesAmount,
    expenses_amount: cashCuts.expensesAmount,
    expected_amount: cashCuts.expectedAmount,
    counted_amount: cashCuts.countedAmount,
    difference: cashCuts.difference,
    notes: cashCuts.notes,
    created_at: cashCuts.createdAt,
    user_id: users.id,
    user_name: users.name,
  })
    .from(cashCuts)
    .leftJoin(users, eq(cashCuts.userId, users.id))
    .orderBy(desc(cashCuts.createdAt))
    .limit(perPage).offset((page - 1) * perPage);

  res.json({
    data: rows.map((r) => ({
      id: r.id, sales_amount: r.sales_amount, expenses_amount: r.expenses_amount,
      expected_amount: r.expected_amount, counted_amount: r.counted_amount,
      difference: r.difference, notes: r.notes,
      user: r.user_id ? { id: r.user_id, name: r.user_name } : null,
      created_at: r.created_at.toISOString(),
    })),
    page,
  });
});

router.post('/', validate(cashCutCreateRequest), async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const { expenses_amount, counted_amount, notes } = getValidated<{
    expenses_amount: number; counted_amount: number; notes?: string;
  }>(req);
  const sales = Number(await salesToday());
  const expected = sales - expenses_amount;
  const difference = counted_amount - expected;
  const [row] = await db.insert(cashCuts).values({
    userId: req.user!.sub,
    salesAmount: sales.toFixed(2),
    expensesAmount: expenses_amount.toFixed(2),
    expectedAmount: expected.toFixed(2),
    countedAmount: counted_amount.toFixed(2),
    difference: difference.toFixed(2),
    notes: notes ?? null,
  }).returning();
  res.status(201).json(row);
});

export default router;
