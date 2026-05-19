import { z } from 'zod';
import { serviceStatusSchema } from './enums';

export const serviceCardResponse = z.object({
  id: z.number(),
  device_type: z.string(),
  brand_model: z.string(),
  issue_description: z.string(),
  status: serviceStatusSchema,
  client: z.object({ id: z.number(), name: z.string(), phone: z.string() }).nullable(),
  technician: z.object({ id: z.number(), name: z.string() }).nullable(),
  received_date: z.string().nullable(),
});
export type ServiceCard = z.infer<typeof serviceCardResponse>;

export const serviceDetailResponse = serviceCardResponse.extend({
  diagnosis: z.string().nullable(),
  labor_cost: z.string(),
  total_cost: z.string(),
  delivered_date: z.string().nullable(),
  created_at: z.string(),
});

export const serviceCreateRequest = z.object({
  client_name: z.string().min(1).max(255),
  client_phone: z.string().min(1).max(20),
  client_email: z.string().email().optional().or(z.literal('')).transform((v) => v || undefined),
  device_type: z.string().min(1).max(100),
  brand_model: z.string().min(1).max(150),
  issue_description: z.string().min(1),
});

export const serviceUpdateStatusRequest = z.object({
  status: serviceStatusSchema,
});
