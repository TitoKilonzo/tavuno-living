function resolveApiBaseUrl(value: string | undefined): string {
  const configured = value?.trim();

  if (!configured) {
    if (import.meta.env.PROD) {
      throw new Error(
        'Tavuno Living is not configured: set VITE_API_URL to your Render API URL in Vercel, then redeploy.'
      );
    }

    return 'http://localhost:4000';
  }

  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    throw new Error('VITE_API_URL must be a complete URL such as https://your-api.onrender.com.');
  }

  const normalizedPath = parsed.pathname.replace(/\/+$/, '');
  const validPath = normalizedPath === '' || normalizedPath === '/api';
  const validProtocol = parsed.protocol === 'https:' || (import.meta.env.DEV && parsed.protocol === 'http:');

  if (
    !validProtocol ||
    !parsed.hostname ||
    parsed.username ||
    parsed.password ||
    !validPath ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error(
      'Invalid VITE_API_URL. Use your HTTPS Render API address, with or without a final /api. Do not include additional paths, credentials, query strings or fragments.'
    );
  }

  // The API client appends /api to every route. Strip an optional /api
  // supplied in Vercel so both common dashboard formats work correctly.
  return parsed.origin;
}

const API = resolveApiBaseUrl(import.meta.env.VITE_API_URL);

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API}/api${normalizedPath}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });

  if (response.status === 204) return undefined as T;

  const data = await response.json().catch(() => ({ error: 'Unexpected server response' }));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data as T;
}

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  featured: boolean;
  category: { name: string; slug: string };
  images: { url: string; alt: string }[];
};
