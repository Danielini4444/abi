import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { eq, and, gt } from 'drizzle-orm';
import { inventories, inventoryMovements } from '@housefix/db-schema';
import { checkoutRequest } from '@housefix/schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';
import { env } from '../../env.js';

const router = Router();
router.use(requireAuth);

router.get('/products', async (_req, res) => {
  const rows = await db.select().from(inventories)
    .where(and(eq(inventories.isActive, true), gt(inventories.quantity, 0)))
    .orderBy(inventories.name);
  res.json(rows.map((r) => ({
    id: r.id,
    name: r.name,
    sku: r.sku,
    price: r.price,
    quantity: r.quantity,
    image_url: r.imagePath ? `${env.PUBLIC_UPLOAD_URL}/${r.imagePath}` : null,
  })));
});

router.post('/checkout', validate(checkoutRequest), async (req, res) => {
  const { items } = getValidated<{ items: { id: number; quantity: number }[] }>(req);
  const userId = req.user!.sub;
  const saleId = randomUUID();

  try {
    const result = await db.transaction(async (tx) => {
      let total = 0;
      let itemCount = 0;
      for (const cartItem of items) {
        const [row] = await tx.select().from(inventories)
          .where(eq(inventories.id, cartItem.id))
          .for('update');
        if (!row || !row.isActive) {
          throw Object.assign(new Error(`Producto ${cartItem.id} no disponible`), { status: 404 });
        }
        if (row.quantity < cartItem.quantity) {
          throw Object.assign(new Error(`Stock insuficiente para "${row.name}" (disponible: ${row.quantity})`), { status: 409 });
        }
        await tx.update(inventories)
          .set({ quantity: row.quantity - cartItem.quantity })
          .where(eq(inventories.id, cartItem.id));
        await tx.insert(inventoryMovements).values({
          inventoryId: cartItem.id,
          userId,
          type: 'salida',
          quantity: cartItem.quantity,
          priceAtTime: row.price,
          reason: `Venta POS #${saleId}`,
        });
        total += Number(row.price) * cartItem.quantity;
        itemCount += cartItem.quantity;
      }
      return { total: total.toFixed(2), itemCount };
    });

    res.status(201).json({ sale_id: saleId, total: result.total, item_count: result.itemCount });
  } catch (e: any) {
    res.status(e.status ?? 500).json({ error: e.message ?? 'Error en checkout' });
  }
});

export default router;
