import { relations } from 'drizzle-orm';
import { users } from './users';
import { clients } from './clients';
import { inventories } from './inventories';
import { inventoryMovements } from './inventory-movements';
import { services } from './services';
import { attendances } from './attendances';
import { cashCuts } from './cash-cuts';
import { payments } from './payments';

export const usersRelations = relations(users, ({ many }) => ({
  attendances: many(attendances),
  cashCuts: many(cashCuts),
  payments: many(payments),
  inventoryMovements: many(inventoryMovements),
  services: many(services),
}));

export const clientsRelations = relations(clients, ({ many }) => ({
  services: many(services),
}));

export const inventoriesRelations = relations(inventories, ({ many }) => ({
  movements: many(inventoryMovements),
}));

export const inventoryMovementsRelations = relations(inventoryMovements, ({ one }) => ({
  inventory: one(inventories, { fields: [inventoryMovements.inventoryId], references: [inventories.id] }),
  user: one(users, { fields: [inventoryMovements.userId], references: [users.id] }),
  service: one(services, { fields: [inventoryMovements.serviceId], references: [services.id] }),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  client: one(clients, { fields: [services.clientId], references: [clients.id] }),
  technician: one(users, { fields: [services.userId], references: [users.id] }),
  movements: many(inventoryMovements),
}));

export const attendancesRelations = relations(attendances, ({ one }) => ({
  user: one(users, { fields: [attendances.userId], references: [users.id] }),
}));

export const cashCutsRelations = relations(cashCuts, ({ one }) => ({
  user: one(users, { fields: [cashCuts.userId], references: [users.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  user: one(users, { fields: [payments.userId], references: [users.id] }),
}));
