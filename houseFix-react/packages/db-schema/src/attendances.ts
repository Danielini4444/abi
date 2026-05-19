import { pgTable, bigserial, bigint, timestamp, index } from 'drizzle-orm/pg-core';
import { attendanceStatusEnum } from './enums';
import { users } from './users';

export const attendances = pgTable(
  'attendances',
  {
    id: bigserial('id', { mode: 'number' }).primaryKey(),
    userId: bigint('user_id', { mode: 'number' }).notNull().references(() => users.id, { onDelete: 'restrict' }),
    checkIn: timestamp('check_in').notNull(),
    checkOut: timestamp('check_out'),
    status: attendanceStatusEnum('status').notNull().default('a_tiempo'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    userCheckInIdx: index('attendances_user_checkin_idx').on(t.userId, t.checkIn),
  }),
);

export type Attendance = typeof attendances.$inferSelect;
