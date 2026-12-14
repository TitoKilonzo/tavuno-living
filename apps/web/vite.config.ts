import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = env.VITE_API_URL?.trim();

  if (mode === 'production') {
    if (!apiUrl) {
      throw new Error(
        'VITE_API_URL is required for production builds. Set it in Vercel to your Render API origin, for example https://your-api.onrender.com.'
      );
    }

    let parsedApiUrl: URL;
    try {
      parsedApiUrl = new URL(apiUrl);
    } catch {
      throw new Error('VITE_API_URL must be an absolute HTTPS URL containing only the API origin.');
    }

    if (parsedApiUrl.protocol !== 'https:' || parsedApiUrl.pathname !== '/' || parsedApiUrl.search || parsedApiUrl.hash) {
      throw new Error('VITE_API_URL must be an HTTPS origin only. Do not include /api, a path, query string, or fragment.');
    }
  }

  return {
    plugins: [react()],
    server: { port: 5173 },
  };
});
