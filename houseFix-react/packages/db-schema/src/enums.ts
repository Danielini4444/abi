import { pgEnum } from 'drizzle-orm/pg-core';
import {
  USER_ROLES,
  SERVICE_STATUSES,
  ATTENDANCE_STATUSES,
  MOVEMENT_TYPES,
  PAYMENT_TYPES,
} from '@housefix/schema';

export const userRoleEnum = pgEnum('user_role', USER_ROLES);
export const serviceStatusEnum = pgEnum('service_status', SERVICE_STATUSES);
export const attendanceStatusEnum = pgEnum('attendance_status', ATTENDANCE_STATUSES);
export const movementTypeEnum = pgEnum('movement_type', MOVEMENT_TYPES);
export const paymentTypeEnum = pgEnum('payment_type', PAYMENT_TYPES);
