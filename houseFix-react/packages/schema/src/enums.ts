import { z } from 'zod';

export const USER_ROLES = ['manager', 'employee'] as const;
export const userRoleSchema = z.enum(USER_ROLES);
export type UserRole = z.infer<typeof userRoleSchema>;

export const SERVICE_STATUSES = [
  'recibido',
  'revision',
  'espera_refaccion',
  'reparado',
  'entregado',
  'cancelado',
] as const;
export const serviceStatusSchema = z.enum(SERVICE_STATUSES);
export type ServiceStatus = z.infer<typeof serviceStatusSchema>;

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  recibido: 'Por Revisar',
  revision: 'En Diagnóstico',
  espera_refaccion: 'Esperando Pieza',
  reparado: 'Listo para Entregar',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const ATTENDANCE_STATUSES = ['a_tiempo', 'retardo', 'falta'] as const;
export const attendanceStatusSchema = z.enum(ATTENDANCE_STATUSES);
export type AttendanceStatus = z.infer<typeof attendanceStatusSchema>;

export const MOVEMENT_TYPES = ['entrada', 'salida', 'ajuste'] as const;
export const movementTypeSchema = z.enum(MOVEMENT_TYPES);
export type MovementType = z.infer<typeof movementTypeSchema>;

export const PAYMENT_TYPES = ['nomina', 'anticipo', 'bono'] as const;
export const paymentTypeSchema = z.enum(PAYMENT_TYPES);
export type PaymentType = z.infer<typeof paymentTypeSchema>;
