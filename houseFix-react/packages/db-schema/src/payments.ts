import { pgTable, bigserial, bigint, numeric, text, date, timestamp } from 'drizzle-orm/pg-core';
import { paymentTypeEnum } from './enums';
import { users } from './users';

export const payments = pgTable('payments', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
  type: paymentTypeEnum('type').notNull(),
  notes: text('notes'),
  paymentDate: date('payment_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
