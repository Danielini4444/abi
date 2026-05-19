import { z } from 'zod';

export const cashCutCreateRequest = z.object({
  expenses_amount: z.coerce.number().nonnegative(),
  counted_amount: z.coerce.number().nonnegative(),
  notes: z.string().max(1000).optional(),
});

export const cashCutResponse = z.object({
  id: z.number(),
  sales_amount: z.string(),
  expenses_amount: z.string(),
  expected_amount: z.string(),
  counted_amount: z.string(),
  difference: z.string(),
  notes: z.string().nullable(),
  user: z.object({ id: z.number(), name: z.string() }).nullable(),
  created_at: z.string(),
});
