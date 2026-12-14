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

In Vercel, set `VITE_API_URL` in Production and Preview to the public HTTPS origin of the Render API, without `/api` or a trailing path. In Render, keep the root directory at the repository root and start with `npm run start -w @tavuno/api`.
