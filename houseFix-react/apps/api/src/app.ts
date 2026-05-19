import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import { env } from './env.js';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import authRouter from './modules/auth/router.js';
import profileRouter from './modules/profile/router.js';
import inventoryRouter from './modules/inventory/router.js';
import posRouter from './modules/pos/router.js';
import servicesRouter from './modules/services/router.js';
import attendanceRouter from './modules/attendance/router.js';
import dashboardRouter from './modules/dashboard/router.js';
import cashCutsRouter from './modules/cash-cuts/router.js';
import employeesRouter from './modules/employees/router.js';
import aiRouter from './modules/ai/router.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(
    pinoHttp({
      transport:
        env.NODE_ENV === 'development'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    }),
  );

  app.use(
    cors({
      origin: env.WEB_URL,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, time: new Date().toISOString() });
  });

  // Static uploads
  app.use('/uploads', express.static(resolve(__dirname, '../storage/uploads')));

  // Modules
  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/inventory', inventoryRouter);
  app.use('/api/pos', posRouter);
  app.use('/api/services', servicesRouter);
  app.use('/api/attendance', attendanceRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/cash-cuts', cashCutsRouter);
  app.use('/api/employees', employeesRouter);
  app.use('/api/ai', aiRouter); // public

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      const e = err as { status?: number; message?: string };
      const status = e.status ?? 500;
      res.status(status).json({ error: e.message ?? 'Internal server error' });
    },
  );

  return app;
}
