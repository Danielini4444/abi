import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { users } from '@housefix/db-schema';
import { employeeCreateRequest } from '@housefix/schema';
import { db } from '../../db/client.js';
import { hashPassword } from '../../auth/password.js';
import { requireAuth } from '../../auth/middleware.js';
import { validate, getValidated } from '../../utils/validate.js';

const router = Router();
router.use(requireAuth);

router.post('/', validate(employeeCreateRequest), async (req, res) => {
  if (req.user!.role !== 'manager') { res.status(403).json({ error: 'Forbidden' }); return; }
  const { name, email, password } = getValidated<{ name: string; email: string; password: string }>(req);
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) { res.status(409).json({ error: 'Correo ya en uso' }); return; }
  const hash = await hashPassword(password);
  const [created] = await db.insert(users).values({
    name, email, password: hash, role: 'employee', isActive: true,
  }).returning({ id: users.id });
  res.status(201).json({ id: created.id });
});

export default router;
