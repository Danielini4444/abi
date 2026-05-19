import { pgTable, bigserial, bigint, varchar, text, numeric, timestamp, index } from 'drizzle-orm/pg-core';
import { serviceStatusEnum } from './enums';
import { clients } from './clients';
import { users } from './users';

export const services = pgTable(
  'services',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    clientId: bigint('client_id', { mode: 'number' }).notNull().references(() => clients.id, { onDelete: 'restrict' }),
    userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'restrict' }),
    deviceType: varchar('device_type', { length: 100 }).notNull(),
    brandModel: varchar('brand_model', { length: 150 }).notNull(),
    issueDescription: text('issue_description').notNull(),
    diagnosis: text('diagnosis'),
    status: serviceStatusEnum('status').notNull().default('recibido'),
    laborCost: numeric('labor_cost', { precision: 10, scale: 2 }).default('0.00'),
    totalCost: numeric('total_cost', { precision: 10, scale: 2 }).default('0.00'),
    receivedDate: timestamp('received_date').defaultNow(),
    deliveredDate: timestamp('delivered_date'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    statusIdx: index('services_status_idx').on(t.status),
    clientIdx: index('services_client_idx').on(t.clientId),
    userIdx: index('services_user_idx').on(t.userId),
  }),
);

export type Service = typeof services.$inferSelect;
