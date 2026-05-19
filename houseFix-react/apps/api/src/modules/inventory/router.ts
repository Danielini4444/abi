import { Router } from 'express';
import { eq, and, or, ilike, count, sql } from 'drizzle-orm';
import { inventories, inventoryMovements } from '@housefix/db-schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';
import { inventoryUpload } from '../../uploads/inventory.js';
import { env } from '../../env.js';

const router = Router();
router.use(requireAuth);

function urlFor(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return `${env.PUBLIC_UPLOAD_URL}/${imagePath}`;
}

function mapItem(row: typeof inventories.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    description: row.description,
    price: row.price,
    buy_price: row.buyPrice,
    quantity: row.quantity,
    min_stock: row.minStock ?? 5,
    is_active: row.isActive,
    image_path: row.imagePath,
    image_url: urlFor(row.imagePath),
  };
}

router.get('/', async (req, res) => {
  const q = (req.query.q as string | undefined)?.trim();
  const page = Math.max(1, Number(req.query.page ?? 1));
  const perPage = Math.min(100, Math.max(1, Number(req.query.per_page ?? 15)));

  const where = and(
    eq(inventories.isActive, true),
    q
      ? or(
          ilike(inventories.name, `%${q}%`),
          ilike(inventories.sku, `%${q}%`),
          ilike(inventories.description, `%${q}%`),
        )
      : undefined,
  );

  const [{ total }] = await db.select({ total: count() }).from(inventories).where(where);
  const rows = await db.select().from(inventories).where(where)
    .orderBy(inventories.name).limit(perPage).offset((page - 1) * perPage);

  res.json({
    data: rows.map(mapItem),
    page, per_page: perPage, total, last_page: Math.max(1, Math.ceil(total / perPage)),
  });
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(inventories).where(eq(inventories.id, id)).limit(1);
  if (!row || !row.isActive) { res.status(404).json({ error: 'No encontrado' }); return; }
  res.json(mapItem(row));
});

router.post('/', inventoryUpload.single('image'), async (req, res) => {
  const body = req.body as Record<string, string | undefined>;
  if (!body.name || !body.price || body.quantity === undefined) {
    res.status(422).json({ error: 'Faltan campos requeridos' }); return;
  }
  const qty = Number(body.quantity);

  const [created] = await db.insert(inventories).values({
    name: body.name,
    sku: body.sku || null,
    description: body.description || null,
    price: body.price,
    buyPrice: body.buy_price || '0.00',
    quantity: qty,
    minStock: body.min_stock ? Number(body.min_stock) : 5,
    isActive: true,
    imagePath: req.file ? `inventory/${req.file.filename}` : null,
  }).returning();

  if (qty > 0) {
    await db.insert(inventoryMovements).values({
      inventoryId: created.id,
      userId: req.user!.sub,
      type: 'entrada',
      quantity: qty,
      priceAtTime: created.price,
      reason: 'Stock inicial',
    });
  }

  res.status(201).json(mapItem(created));
});

router.patch('/:id', inventoryUpload.single('image'), async (req, res) => {
  const id = Number(req.params.id);
  const [existing] = await db.select().from(inventories).where(eq(inventories.id, id)).limit(1);
  if (!existing || !existing.isActive) { res.status(404).json({ error: 'No encontrado' }); return; }

  const body = req.body as Record<string, string | undefined>;
  const updates: Partial<typeof inventories.$inferInsert> = {};
  if (body.name !== undefined) updates.name = body.name;
  if (body.sku !== undefined) updates.sku = body.sku || null;
  if (body.description !== undefined) updates.description = body.description || null;
  if (body.price !== undefined) updates.price = body.price;
  if (body.buy_price !== undefined) updates.buyPrice = body.buy_price || '0.00';
  if (body.min_stock !== undefined) updates.minStock = Number(body.min_stock);
  if (req.file) updates.imagePath = `inventory/${req.file.filename}`;

  const newQty = body.quantity !== undefined ? Number(body.quantity) : existing.quantity;
  const diff = newQty - existing.quantity;
  if (diff !== 0) updates.quantity = newQty;

  const [updated] = await db.update(inventories).set(updates).where(eq(inventories.id, id)).returning();

  if (diff !== 0) {
    await db.insert(inventoryMovements).values({
      inventoryId: id,
      userId: req.user!.sub,
      type: 'ajuste',
      quantity: Math.abs(diff),
      priceAtTime: updated.price,
      reason: `Ajuste manual (${diff > 0 ? '+' : ''}${diff})`,
    });
  }

  res.json(mapItem(updated));
});

router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const [existing] = await db.select().from(inventories).where(eq(inventories.id, id)).limit(1);
  if (!existing || !existing.isActive) { res.status(404).json({ error: 'No encontrado' }); return; }
  await db.update(inventories).set({ isActive: false }).where(eq(inventories.id, id));
  res.json({ ok: true });
});

export default router;
