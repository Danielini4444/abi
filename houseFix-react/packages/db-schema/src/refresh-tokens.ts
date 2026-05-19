import { pgTable, uuid, bigint, varchar, timestamp, index, text } from 'drizzle-orm/pg-core';
import { users } from './users';

export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 128 }).notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    revokedAt: timestamp('revoked_at'),
    userAgent: text('user_agent'),
    ip: varchar('ip', { length: 45 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    tokenIdx: index('refresh_token_hash_idx').on(t.tokenHash),
    userIdx: index('refresh_token_user_idx').on(t.userId),
  }),
);
