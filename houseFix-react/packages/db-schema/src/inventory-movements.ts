import { pgTable, bigserial, bigint, integer, numeric, varchar, timestamp, index } from 'drizzle-orm/pg-core';
import { movementTypeEnum } from './enums';
import { inventories } from './inventories';
import { users } from './users';
import { services } from './services';

export const inventoryMovements = pgTable(
  'inventory_movements',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    inventoryId: bigint('inventory_id', { mode: 'number' }).notNull().references(() => inventories.id, { onDelete: 'cascade' }),
    userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'restrict' }),
    serviceId: bigint('service_id', { mode: 'number' }).references(() => services.id, { onDelete: 'set null' }),
    type: movementTypeEnum('type').notNull(),
    quantity: integer('quantity').notNull(),
    priceAtTime: numeric('price_at_time', { precision: 10, scale: 2 }),
    reason: varchar('reason', { length: 255 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    typeCreatedIdx: index('inv_movements_type_created_idx').on(t.type, t.createdAt),
    inventoryIdx: index('inv_movements_inventory_idx').on(t.inventoryId),
  }),
);

export type InventoryMovement = typeof inventoryMovements.$inferSelect;
