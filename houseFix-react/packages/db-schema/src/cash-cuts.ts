import { pgTable, bigserial, bigint, numeric, text, timestamp } from 'drizzle-orm/pg-core';
import { users } from './users';

export const cashCuts = pgTable('cash_cuts', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'restrict' }),
  salesAmount: numeric('sales_amount', { precision: 10, scale: 2 }).notNull(),
  expensesAmount: numeric('expenses_amount', { precision: 10, scale: 2 }).notNull().default('0.00'),
  expectedAmount: numeric('expected_amount', { precision: 10, scale: 2 }).notNull(),
  countedAmount: numeric('counted_amount', { precision: 10, scale: 2 }).notNull(),
  difference: numeric('difference', { precision: 10, scale: 2 }).notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type CashCut = typeof cashCuts.$inferSelect;
