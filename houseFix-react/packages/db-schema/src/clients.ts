import { pgTable, bigserial, varchar, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';

export const clients = pgTable(
  'clients',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    email: varchar('email', { length: 255 }),
    address: text('address'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    phoneUnique: uniqueIndex('clients_phone_unique').on(t.phone),
  }),
);

export type Client = typeof clients.$inferSelect;
