# Render build failure review — 14 December 2026

## What the log establishes

The Render deployment stops during `apps/api` TypeScript compilation. Vite is not reached and the API process never starts. The `npm fund` lines are informational. The 11 vulnerability counts are a separate dependency-audit warning and are not the direct cause of the TypeScript build failure.

## Primary root cause

The log goes directly from the root `npm run build` script to the API `tsc -p tsconfig.json` command. It does not show `prisma generate` running first. The schema does define the `ShipmentStatus` enum and the relevant Product/Shipment models. Without a generated Prisma Client based on that schema, Prisma's placeholder/uninitialized client typing causes the downstream errors: missing `ShipmentStatus`, implicit `product` / `image` / `tx` callback types, and query results typed as `{}`.

The API workspace now has a `prebuild` hook that always runs:

```bash
prisma generate --schema prisma/schema.prisma
```

This executes before `tsc` whenever the API build is invoked through the root workspace build. A `pretest` hook does the same before Vitest. The Render build command can therefore remain simple:

```bash
npm install --include=dev --no-audit --no-fund && npm run build
```

If the Render dashboard has a manually configured Build Command, update it to this exact command. A dashboard override can take precedence over `render.yaml`.

## Additional strict-TypeScript fixes

- Shipment and payment route IDs are validated with Zod before being passed to service methods. This satisfies `noUncheckedIndexedAccess` for Express route parameters.
- The delivery transition lookup now safely handles an undefined indexed value.
- The shutdown handler's Promise rejection is explicitly typed as `unknown`.
- `express-rate-limit` was updated to v8 and its named `rateLimit` export is used consistently.

The remaining callback inference errors should be resolved by generating Prisma Client from the checked-in schema before TypeScript compilation; they must not be silenced with `any` or disabled strictness.

## Dependency security updates

The dependency manifest was updated to patched/current compatible lines: Prisma Client/CLI 6.19.3, Vite 6.4.6, Vitest 5.1.2, Express 4.22.3, express-rate-limit 8.7.6, Argon2 0.45.3, jose 6.3.1 and Helmet 8.3.0. The Vitest 2.x line shown in the project manifest was replaced with Vitest 5.1.2. Vitest 5.1.2 no longer lists Tinypool as a direct dependency; where Tinypool is present transitively elsewhere, use 2.1.2 or newer to include both October 2026 prototype-pollution fixes. Vite 6.4.6 is the fixed 6.x release line for the December 2026 Vite security advisory.

The 11 findings in the supplied Render log cannot be mapped one-by-one because the log does not contain the `npm audit` advisory report or a lockfile. Do not run `npm audit fix --force`; it may introduce unrelated major-version changes. Run a fresh audit against the committed lockfile and inspect any remaining findings.

## Required local verification

Run from the project root after installing dependencies:

```bash
npm install --include=dev
npm run db:generate -w @tavuno/api
npm run build
npm test
npm audit --audit-level=moderate
```

Commit the generated `package-lock.json` after reviewing it. Then change hosted install commands to `npm ci --include=dev --no-audit --no-fund` so Render and Vercel use the same dependency graph. Do not claim a zero-vulnerability audit until `npm audit` completes against that committed lockfile.

## Status of this patch

Source/configuration changes are applied. A full install, generated-client typecheck, test run and audit could not be executed in this environment because DNS resolution to `registry.npmjs.org` failed (`EAI_AGAIN`). The patch is therefore not represented as a verified successful build.
