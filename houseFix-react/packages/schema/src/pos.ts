import { z } from 'zod';

export const posProductResponse = z.object({
  id: z.number(),
  name: z.string(),
  sku: z.string().nullable(),
  price: z.string(),
  quantity: z.number(),
  image_url: z.string().nullable(),
});
export type PosProduct = z.infer<typeof posProductResponse>;

export const cartItemSchema = z.object({
  id: z.number(),
  quantity: z.number().int().min(1),
});

export const checkoutRequest = z.object({
  items: z.array(cartItemSchema).min(1),
});
export type CheckoutRequest = z.infer<typeof checkoutRequest>;

export const checkoutResponse = z.object({
  sale_id: z.string(),
  total: z.string(),
  item_count: z.number(),
});
