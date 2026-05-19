import { z } from 'zod';

export const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(15),
});

export type PaginationQuery = z.infer<typeof paginationQuery>;

export function paginated<T extends z.ZodTypeAny>(item: T) {
  return z.object({
    data: z.array(item),
    page: z.number(),
    per_page: z.number(),
    total: z.number(),
    last_page: z.number(),
  });
}

export const idParam = z.object({ id: z.coerce.number().int().positive() });
