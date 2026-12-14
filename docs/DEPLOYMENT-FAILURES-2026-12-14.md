# Deployment failures — 2026-12-14

## Vercel

Observed error: `src/lib/api.ts(1,24): error TS2339: Property 'env' does not exist on type 'ImportMeta'.`

Cause: the frontend TypeScript program did not include Vite client declarations.

Fix: `apps/web/src/vite-env.d.ts` references `vite/client` and declares `VITE_API_URL`. Production Vite builds also validate the API origin so a blank environment value cannot silently fall back to localhost.

Also observed npm warnings for blocked `esbuild` lifecycle scripts. The root package now approves only the `esbuild` install script through npm's `allowScripts` policy.

## Render

Observed error: Node could not find `/opt/render/project/src/apps/api/dist/server.js`.

Cause: TypeScript has `rootDir: "."` and compiles `src/server.ts` to `dist/src/server.js`; the deployed package's start script was targeting `dist/server.js`.

Fix: `apps/api/package.json` starts `node dist/src/server.js`. The Render Start Command should remain `npm run start -w @tavuno/api`, with the repository root as the Render Root Directory. Deploy a commit containing this package file; a dashboard or repository still using the old file will continue to fail.

## Required operator configuration

In Vercel, set `VITE_API_URL` in Production and Preview to the public HTTPS Render API address. The accepted forms are `https://your-api.onrender.com` and `https://your-api.onrender.com/api` (a trailing slash is allowed); the frontend normalizes both to the API origin before appending `/api` to request paths. Other paths, credentials, queries and fragments are rejected. In Render, keep the root directory at the repository root and start with `npm run start -w @tavuno/api`.


## 2026-12-14: Vercel rejected an API URL ending in `/api`

Observed error: `VITE_API_URL must be an HTTPS origin only. Do not include /api, a path, query string, or fragment.`

Cause: the Vite production validation accepted only the root origin, while the value entered in the Vercel dashboard included the conventional `/api` suffix. The browser API client also appends `/api` itself, so blindly accepting a suffix without normalizing it could create `/api/api` requests.

Fix: production validation now accepts either the HTTPS origin or the same origin followed by exactly `/api` (optional trailing slash). The browser API client strips the optional suffix and constructs all API requests from the normalized origin. Unknown paths, credentials, query strings, fragments and HTTP production URLs remain invalid.

Vercel examples:

- Recommended: `https://your-api-service.onrender.com`
- Also accepted: `https://your-api-service.onrender.com/api`

After changing the Vercel environment variable, redeploy both Production and Preview as applicable.
