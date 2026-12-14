import { PrismaClient } from '@prisma/client';

// Render's pooled connection string goes through PgBouncer, which does not support Prisma's
// prepared statements unless `pgbouncer=true` is set. Add it automatically so a missing flag
// can't cause "prepared statement already exists" errors in production.
function databaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url || process.env.NODE_ENV !== 'production') return url;
  try {
    const parsed = new URL(url);
    const pooled = parsed.hostname.includes('pgbouncer') || parsed.port === '6432';
    if (pooled && !parsed.searchParams.has('pgbouncer')) parsed.searchParams.set('pgbouncer', 'true');
    return parsed.toString();
  } catch {
    return url;
  }
}

export const prisma = new PrismaClient({
  datasourceUrl: databaseUrl(),
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
