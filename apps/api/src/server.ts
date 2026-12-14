import 'dotenv/config';
import { validateEnvironment } from './env.js';
validateEnvironment();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { prisma } from './db.js';
import { getAllowedOrigins } from './config/origins.js';
import { originGuard } from './middleware/security.js';
import { HttpError } from './utils/http.js';
import { productsRouter } from './routes/products.js';
import { authRouter } from './routes/auth.js';
import { ordersRouter } from './routes/orders.js';
import { paymentsRouter } from './routes/payments.js';
import { adminRouter } from './routes/admin.js';
import { shipmentsRouter } from './routes/shipments.js';
import { assistantRouter } from './routes/assistant.js';

const app = express();
const allowedOrigins = getAllowedOrigins();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: process.env.NODE_ENV === 'production' ? undefined : false,
}));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }
    callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  maxAge: 86_400,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(originGuard);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'tavuno-living-api', time: new Date().toISOString() });
});

app.get('/api/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ready', service: 'tavuno-living-api', database: 'connected' });
  } catch (error) {
    console.error('Readiness check failed', error instanceof Error ? error.name : 'unknown');
    res.status(503).json({ status: 'not_ready', service: 'tavuno-living-api' });
  }
});

app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }), authRouter);
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 180, standardHeaders: true, legacyHeaders: false }));
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/shipments', shipmentsRouter);
app.use('/api/assistant', assistantRouter);

app.use((_req, _res, next) => next(new HttpError(404, 'Route not found')));
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err instanceof Error && err.name === 'ZodError') return res.status(400).json({ error: 'Invalid request data' });
  console.error('Unhandled request error', err);
  return res.status(500).json({ error: 'An unexpected error occurred' });
});

const port = Number(process.env.PORT) || 4000;
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Tavuno Living API listening on 0.0.0.0:${port}`);
});

let shuttingDown = false;
const shutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received; closing Tavuno Living API`);
  server.close(() => {
    void prisma.$disconnect().catch((error: unknown) => {
      console.error('Database disconnect failed during shutdown', error instanceof Error ? error.name : 'unknown');
    }).finally(() => process.exit(0));
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
