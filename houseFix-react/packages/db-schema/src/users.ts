import {
  pgTable,
  bigserial,
  varchar,
  boolean,
  timestamp,
  numeric,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { userRoleEnum } from './enums';

export const users = pgTable(
  'users',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    role: userRoleEnum('role').notNull(),
    phone: varchar('phone', { length: 20 }),
    hourlyRate: numeric('hourly_rate', { precision: 10, scale: 2 }).default('0.00'),
    isActive: boolean('is_active').notNull().default(true),
    emailVerifiedAt: timestamp('email_verified_at'),
    password: varchar('password', { length: 255 }).notNull(),
    rememberToken: varchar('remember_token', { length: 100 }),
    twoFactorCodeHash: varchar('two_factor_code_hash', { length: 255 }),
    twoFactorExpiresAt: timestamp('two_factor_expires_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    emailIdx: uniqueIndex('users_email_unique').on(t.email),
    roleIdx: index('users_role_idx').on(t.role),
  }),
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
