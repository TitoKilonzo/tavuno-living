# Tavuno Living — Furniture Commerce Platform

Project directory: `tavuno-living/`. The extracted folder and application branding use the Tavuno Living name.

Brand identity: **Tavuno Living**. The in-store AI furniture stylist is **Tavi**. See [`BRAND.md`](./BRAND.md) for the naming, colour and identity guide.

Production-oriented full-stack furniture commerce starter with a customer storefront, REST API, PostgreSQL/Prisma data model, M-Pesa STK Push, Pesapal card checkout, order management, shipment lifecycle, RBAC, a responsive PWA storefront, and Tavi — the AI furniture shopping assistant.

## Stack
- React + TypeScript + Vite + Tailwind CSS
- Node.js 22+, Express, TypeScript, Zod
- PostgreSQL + Prisma ORM
- Argon2 password hashing, signed HttpOnly cookies, CSRF origin checks, rate limits, Helmet
- Safaricom Daraja STK Push (M-Pesa) and Pesapal API 3.0 (Visa/Mastercard)

## Local setup
1. Install Node.js 22.18+ and PostgreSQL 15+.
2. Copy `.env.example` to `apps/api/.env` and set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `WEB_ORIGIN`, and `API_PUBLIC_URL`. Copy `apps/web/.env.example` to `apps/web/.env`.
3. Run `npm install --include=dev` (this generates the root `package-lock.json`; review `npm audit`, then commit the lockfile before using CI for reproducible installs).
4. Run `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`. The API `prebuild` and `pretest` lifecycle hooks also regenerate Prisma Client automatically, so the build cannot compile against an ungenerated client. `DATABASE_URL` is the Prisma runtime URL and `DIRECT_URL` is the direct PostgreSQL URL used by Prisma migrations; they may point to the same local database.
5. Run `npm run dev`.
6. Open `http://localhost:5173`; API liveness is at `http://localhost:4000/api/health` and database readiness is at `http://localhost:4000/api/ready`.

The seed creates sample furniture products and a development admin account only when `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` are explicitly set in `apps/api/.env`. Never use development credentials in production.

## Tavi AI shopping assistant
Tavi is a catalogue-grounded furniture shopping assistant exposed through `POST /api/assistant/chat`. It queries active products from PostgreSQL and provides only a bounded live catalogue context to the model. Only matching catalogue records are shown as product cards beneath a response. Tavi is instructed not to invent product specifications, prices, stock, warranties, delivery estimates or store policies, and it cannot place orders, take payments or access private customer/order information.

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in the API service environment. The model key is read only by the API server and must never be prefixed with `VITE_` or added to frontend environment variables. The default model is `gpt-6.2-sol`. The API applies message-length validation and a per-IP rate limit. Chat transcripts are not written to the application database; the current browser session holds the displayed messages.

Tavi requires network access to the OpenAI Responses API. Without a valid server-side key, the endpoint returns an explicit service-not-configured response rather than a simulated answer.

## Payment configuration
### M-Pesa
Set the Daraja credentials, shortcode, passkey and a publicly reachable HTTPS callback URL. The callback URL must be registered in your Daraja app and include the configured secret query token. Keep that token private. The app creates a pending payment before requesting STK Push and marks it paid only after a successful Daraja callback whose checkout request ID matches the pending payment. Use sandbox first.

### Cards
Set Pesapal API 3.0 credentials, a registered IPN ID and a public callback URL. Register the IPN URL in Pesapal before submitting orders. The server obtains the transaction status from Pesapal before marking an order paid; browser redirects are never treated as proof of payment. Use the sandbox endpoints first.

### Delivery
The platform includes an internal delivery workflow: delivery fee calculation, address validation, shipment creation, courier assignment, dispatch, status history and tracking reference. Set the optional courier API variables and implement the provider-specific adapter in `apps/api/src/services/delivery.service.ts` when contracting a courier. No fake courier booking is reported as successful.

## Deployment: Vercel + Render
See [`docs/DEPLOYMENT-VERCEL-RENDER.md`](./docs/DEPLOYMENT-VERCEL-RENDER.md) and [`docs/BUILD-FAILURE-2026-12-14.md`](./docs/BUILD-FAILURE-2026-12-14.md) for the complete setup, exact Vercel and Render settings, environment variables, custom-domain and cookie guidance, database pooling, payment callback registration, and production verification checklist. The root `render.yaml` provisions the Render API and PostgreSQL. Deploy the Vite frontend from the `apps/web` directory on Vercel. Set `VITE_API_URL` to the Render API HTTPS address; either the origin or the same origin ending in `/api` is accepted and normalized.

## Security / production checklist
- Use strong unique secrets (32+ random bytes), HTTPS, production provider credentials and restricted database credentials.
- Set `WEB_ORIGIN` to the exact production storefront origin and add only specific additional origins in `WEB_ORIGINS`. Wildcard CORS is not supported. Use same-parent custom domains for the storefront and API so secure session cookies remain same-site.
- Enable provider webhook/IPN endpoints only after registering the correct public URLs.
- Configure a managed secrets store, database backups/PITR, uptime monitoring and centralized error tracking.
- Add a CDN and object storage for production product imagery; sample images use optimized Unsplash image URLs.
- Configure a real courier partner and contract-specific API mapping before advertising live courier booking.
- Run `npm audit`, dependency scanning, integration tests, load tests and a restore drill before launch.
- Add MFA for administrators before handling production customer/payment data.

## API overview
- `POST /api/assistant/chat` — catalogue-grounded Tavi AI shopping assistance (requires `OPENAI_API_KEY`)
- `GET /api/products` — paginated, searchable product catalogue
- `GET /api/products/:slug` — product detail
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/orders` — create order from server-priced product IDs
- `GET /api/orders` — customer order history (paginated)
- `POST /api/payments/:orderId/mpesa` — initiate STK Push
- `POST /api/payments/:orderId/pesapal` — initiate card checkout
- `POST /api/payments/mpesa/callback` — Daraja callback
- `GET /api/payments/pesapal/ipn` — Pesapal IPN status reconciliation
- `GET /api/shipments/:trackingCode` — public tracking
- `PATCH /api/admin/shipments/:id` — admin shipment status/assignment

All list endpoints use bounded pagination. Admin routes require an authenticated ADMIN role. Payment callbacks are idempotent and reconcile against provider status.


## Typography and accessibility

The storefront uses Inter for interface and body text and Manrope for display headings. The standard body size is 16px, key product and form text has been enlarged, mobile sizes are separately tuned, and keyboard focus indicators plus reduced-motion support are included.
