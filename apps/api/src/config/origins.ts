export type OriginEnvironment = {
  WEB_ORIGIN?: string;
  WEB_ORIGINS?: string;
};

function normalizeOrigin(value: string): string {
  const candidate = value.trim();
  const parsed = new URL(candidate);
  if (parsed.origin !== candidate.replace(/\/$/, '') || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error(`Invalid web origin: ${candidate}. Supply an origin only, without a path or query string.`);
  }
  return parsed.origin;
}

export function getAllowedOrigins(environment: OriginEnvironment = process.env): Set<string> {
  const configured = [environment.WEB_ORIGIN, ...(environment.WEB_ORIGINS ?? '').split(',')]
    .filter((value): value is string => Boolean(value?.trim()));

  return new Set(configured.map(normalizeOrigin));
}

export function isAllowedOrigin(origin: string, environment: OriginEnvironment = process.env): boolean {
  try {
    return getAllowedOrigins(environment).has(origin);
  } catch {
    return false;
  }
}
