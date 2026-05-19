import { z } from 'zod';
import { attendanceStatusSchema } from './enums';

export const attendanceCreateRequest = z.object({
  user_id: z.coerce.number().int().positive(),
  status: attendanceStatusSchema,
});

export const employeeAttendanceTodayResponse = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  today_record: z
    .object({
      id: z.number(),
      status: attendanceStatusSchema,
      check_in: z.string(),
      check_out: z.string().nullable(),
    })
    .nullable(),
});
