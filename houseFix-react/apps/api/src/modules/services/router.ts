import { Router } from 'express';
import { eq, inArray, not } from 'drizzle-orm';
import { services, clients } from '@housefix/db-schema';
import { serviceCreateRequest, serviceUpdateStatusRequest, type ServiceStatus } from '@housefix/schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();
router.use(requireAuth);

const KANBAN_COLUMNS: Record<string, ServiceStatus[]> = {
  pendientes: ['recibido'],
  en_proceso: ['revision', 'espera_refaccion'],
  listos: ['reparado'],
};

router.get('/', async (_req, res) => {
  const rows = await db.query.services.findMany({
    where: not(inArray(services.status, ['entregado', 'cancelado'])),
    with: { client: true, technician: true },
    orderBy: (s, { desc }) => [desc(s.id)],
  });

  const cards = rows.map((s) => ({
    id: s.id,
    device_type: s.deviceType,
    brand_model: s.brandModel,
    issue_description: s.issueDescription,
    status: s.status,
    received_date: s.receivedDate?.toISOString() ?? null,
    client: s.client ? { id: s.client.id, name: s.client.name, phone: s.client.phone } : null,
    technician: s.technician ? { id: s.technician.id, name: s.technician.name } : null,
  }));

  const columns = {
    pendientes: cards.filter((c) => KANBAN_COLUMNS.pendientes.includes(c.status)),
    en_proceso: cards.filter((c) => KANBAN_COLUMNS.en_proceso.includes(c.status)),
    listos: cards.filter((c) => KANBAN_COLUMNS.listos.includes(c.status)),
  };
  res.json({ columns });
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const svc = await db.query.services.findFirst({
    where: eq(services.id, id),
    with: { client: true, technician: true },
  });
  if (!svc) { res.status(404).json({ error: 'No encontrado' }); return; }
  res.json({
    id: svc.id,
    device_type: svc.deviceType,
    brand_model: svc.brandModel,
    issue_description: svc.issueDescription,
    diagnosis: svc.diagnosis,
    status: svc.status,
    labor_cost: svc.laborCost,
    total_cost: svc.totalCost,
    received_date: svc.receivedDate?.toISOString() ?? null,
    delivered_date: svc.deliveredDate?.toISOString() ?? null,
    created_at: svc.createdAt.toISOString(),
    client: svc.client ? { id: svc.client.id, name: svc.client.name, phone: svc.client.phone } : null,
    technician: svc.technician ? { id: svc.technician.id, name: svc.technician.name } : null,
  });
});

router.post('/', validate(serviceCreateRequest), async (req, res) => {
  const body = getValidated<{
    client_name: string; client_phone: string; client_email?: string;
    device_type: string; brand_model: string; issue_description: string;
  }>(req);

  // firstOrCreate client by phone
  let [client] = await db.select().from(clients).where(eq(clients.phone, body.client_phone)).limit(1);
  if (!client) {
    [client] = await db.insert(clients).values({
      name: body.client_name,
      phone: body.client_phone,
      email: body.client_email ?? null,
    }).returning();
  }

  const [created] = await db.insert(services).values({
    clientId: client.id,
    userId: req.user!.sub,
    deviceType: body.device_type,
    brandModel: body.brand_model,
    issueDescription: body.issue_description,
    status: 'recibido',
  }).returning();

  res.status(201).json({ id: created.id });
});

router.patch('/:id/status', validate(serviceUpdateStatusRequest), async (req, res) => {
  const id = Number(req.params.id);
  const { status } = getValidated<{ status: ServiceStatus }>(req);
  const updates: Partial<typeof services.$inferInsert> = { status };
  if (status === 'entregado') updates.deliveredDate = new Date();
  const [updated] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
  if (!updated) { res.status(404).json({ error: 'No encontrado' }); return; }
  res.json({ ok: true, status: updated.status });
});

export default router;
