import {
  pgTable,
  bigserial,
  varchar,
  text,
  integer,
  boolean,
  numeric,
  timestamp,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';

export const inventories = pgTable(
  'inventories',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    sku: varchar('sku', { length: 50 }),
    description: text('description'),
    quantity: integer('quantity').notNull().default(0),
    minStock: integer('min_stock').default(5),
    price: numeric('price', { precision: 8, scale: 2 }).notNull(),
    buyPrice: numeric('buy_price', { precision: 10, scale: 2 }).default('0.00'),
    isActive: boolean('is_active').notNull().default(true),
    imagePath: varchar('image_path', { length: 255 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    skuUnique: uniqueIndex('inventories_sku_unique').on(t.sku),
    activeIdx: index('inventories_is_active_idx').on(t.isActive),
  }),
);

export type Inventory = typeof inventories.$inferSelect;
