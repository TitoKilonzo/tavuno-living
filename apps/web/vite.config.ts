import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function validateApiUrl(value: string | undefined): void {
  const apiUrl = value?.trim();

  if (!apiUrl) {
    throw new Error(
      'VITE_API_URL is required for production builds. In Vercel, set it to your Render API URL, for example https://your-api.onrender.com. A trailing /api is also accepted.'
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error(
      'VITE_API_URL must be an absolute HTTPS URL, for example https://your-api.onrender.com or https://your-api.onrender.com/api.'
    );
  }

  const normalizedPath = parsed.pathname.replace(/\/+$/, '');
  const allowedPath = isAllowedApiPath(normalizedPath);

  if (
    parsed.protocol !== 'https:' ||
    !parsed.hostname ||
    parsed.username ||
    parsed.password ||
    !allowedPath ||
    parsed.search ||
    parsed.hash
  ) {
    throw new Error(
      'Invalid VITE_API_URL. Use only the HTTPS Render API origin, optionally followed by /api. Examples: https://your-api.onrender.com or https://your-api.onrender.com/api. Do not include query strings or fragments.'
    );
  }
}

function isAllowedApiPath(path: string): boolean {
  return path === '' || path === '/api';
}

export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), 'VITE_');
  // Vercel injects project environment variables into process.env at build time.
  const apiUrl = process.env.VITE_API_URL ?? fileEnv.VITE_API_URL;

  if (mode === 'production') {
    validateApiUrl(apiUrl);
  }

  return {
    plugins: [react()],
    server: { host: '0.0.0.0', port: 5173 },
  };
});
