import { Router } from 'express';
import { eq, and, gte, lt, sql } from 'drizzle-orm';
import { users, attendances } from '@housefix/db-schema';
import { attendanceCreateRequest } from '@housefix/schema';
import { db } from '../../db/client.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();
router.use(requireAuth);

function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function startOfTomorrow() { const x = startOfDay(); x.setDate(x.getDate() + 1); return x; }

router.get('/today', async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const employees = await db.select().from(users).where(eq(users.role, 'employee'));
  const todayStart = startOfDay();
  const tomorrowStart = startOfTomorrow();
  const records = await db.select().from(attendances)
    .where(and(gte(attendances.checkIn, todayStart), lt(attendances.checkIn, tomorrowStart)));

  const data = employees.map((e) => {
    const r = records.find((x) => x.userId === e.id);
    return {
      id: e.id, name: e.name, email: e.email,
      today_record: r ? {
        id: r.id, status: r.status,
        check_in: r.checkIn.toISOString(),
        check_out: r.checkOut?.toISOString() ?? null,
      } : null,
    };
  });
  res.json(data);
});

router.post('/', validate(attendanceCreateRequest), async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const { user_id, status } = getValidated<{ user_id: number; status: 'a_tiempo' | 'retardo' | 'falta' }>(req);
  const [existing] = await db.select().from(attendances)
    .where(and(eq(attendances.userId, user_id), gte(attendances.checkIn, startOfDay()), lt(attendances.checkIn, startOfTomorrow())))
    .limit(1);
  if (existing) { res.status(409).json({ error: 'Ya hay registro hoy para este empleado' }); return; }
  await db.insert(attendances).values({ userId: user_id, checkIn: new Date(), status });
  res.json({ ok: true });
});

router.get('/export.csv', async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const sevenAgo = new Date(); sevenAgo.setDate(sevenAgo.getDate() - 7);
  const rows = await db.execute(sql`
    SELECT u.name, a.check_in, a.check_out, a.status
      FROM attendances a JOIN users u ON u.id = a.user_id
     WHERE a.check_in >= ${sevenAgo}
     ORDER BY u.name, a.check_in
  `);
  const lines: string[] = ['Empleado,Entrada,Salida,Estado'];
  for (const r of rows.rows as any[]) {
    lines.push([
      `"${(r.name as string).replace(/"/g, '""')}"`,
      new Date(r.check_in).toISOString(),
      r.check_out ? new Date(r.check_out).toISOString() : '',
      r.status,
    ].join(','));
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="asistencia.csv"');
  res.write('﻿'); // BOM for Excel
  res.end(lines.join('\n'));
});

export default router;
