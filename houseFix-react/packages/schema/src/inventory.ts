import { z } from 'zod';

export const inventoryItemResponse = z.object({
  id: z.number(),
  name: z.string(),
  sku: z.string().nullable(),
  description: z.string().nullable(),
  price: z.string(),
  buy_price: z.string().nullable(),
  quantity: z.number(),
  min_stock: z.number(),
  is_active: z.boolean(),
  image_path: z.string().nullable(),
  image_url: z.string().nullable(),
});
export type InventoryItem = z.infer<typeof inventoryItemResponse>;

export const inventoryCreateRequest = z.object({
  name: z.string().min(1).max(100),
  sku: z.string().max(50).nullable().optional(),
  description: z.string().nullable().optional(),
  price: z.coerce.number().nonnegative(),
  buy_price: z.coerce.number().nonnegative().optional(),
  quantity: z.coerce.number().int().nonnegative(),
  min_stock: z.coerce.number().int().min(1).default(5),
});
export type InventoryCreateRequest = z.infer<typeof inventoryCreateRequest>;

export const inventoryUpdateRequest = inventoryCreateRequest.partial();

export const inventoryListQuery = z.object({
  q: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(15),
});
