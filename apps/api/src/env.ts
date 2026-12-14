import { getAllowedOrigins } from './config/origins.js';

const required = ['DATABASE_URL', 'DIRECT_URL', 'JWT_SECRET', 'WEB_ORIGIN', 'API_PUBLIC_URL'] as const;

function assertHttpsUrl(value: string | undefined, name: string): void {
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid absolute URL`);
  }
  if (parsed.protocol !== 'https:') throw new Error(`${name} must use HTTPS in production`);
}

export function validateEnvironment(): void {
  for (const key of required) {
    if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
  }

  if ((process.env.JWT_SECRET ?? '').length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters');
  }

  const allowedOrigins = getAllowedOrigins();
  if (allowedOrigins.size === 0) throw new Error('Configure at least one allowed web origin');

  if (process.env.NODE_ENV === 'production') {
    for (const origin of allowedOrigins) assertHttpsUrl(origin, 'WEB_ORIGIN / WEB_ORIGINS');
    assertHttpsUrl(process.env.API_PUBLIC_URL, 'API_PUBLIC_URL');
  }
}
