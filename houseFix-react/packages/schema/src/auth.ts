import { z } from 'zod';
import { userRoleSchema } from './enums';

export const loginRequest = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginRequest = z.infer<typeof loginRequest>;

export const twoFactorVerifyRequest = z.object({
  code: z.string().regex(/^\d{6}$/, 'Código de 6 dígitos'),
});
export type TwoFactorVerifyRequest = z.infer<typeof twoFactorVerifyRequest>;

export const forgotPasswordRequest = z.object({
  email: z.string().email(),
});

export const resetPasswordRequest = z.object({
  token: z.string().min(10),
  password: z.string().min(8),
});

export const userResponse = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  role: userRoleSchema,
});
export type UserResponse = z.infer<typeof userResponse>;

export const loginEmployeeResponse = z.object({
  kind: z.literal('full'),
  access: z.string(),
  user: userResponse,
});

export const loginManagerResponse = z.object({
  kind: z.literal('pending2fa'),
  pending2fa: z.string(),
});

export const loginResponse = z.discriminatedUnion('kind', [
  loginEmployeeResponse,
  loginManagerResponse,
]);
export type LoginResponse = z.infer<typeof loginResponse>;

export const changePasswordRequest = z.object({
  current_password: z.string().min(1),
  password: z.string().min(8),
});

export const updateProfileRequest = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
});

export const deleteAccountRequest = z.object({
  password: z.string().min(1),
});
