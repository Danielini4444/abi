import { z } from 'zod';

export const aiAskRequest = z.object({
  prompt: z.string().min(1).max(4000),
});

export const aiAskResponse = z.object({
  model: z.string(),
  answer: z.string(),
});
