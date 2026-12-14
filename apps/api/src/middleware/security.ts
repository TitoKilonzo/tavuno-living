import type { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/http.js';
import { isAllowedOrigin } from '../config/origins.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const PROVIDER_WEBHOOK_PATHS = new Set([
  '/api/payments/mpesa/callback',
  '/api/payments/pesapal/ipn',
]);

export function originGuard(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method) || PROVIDER_WEBHOOK_PATHS.has(req.path)) {
    next();
    return;
  }

  const origin = req.get('origin');
  if (!origin || !isAllowedOrigin(origin)) {
    next(new HttpError(403, 'Request origin is not allowed'));
    return;
  }

  next();
}
