# Tavuno Living | Furniture Commerce Platform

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
2. Copy `.env.example` to `apps/api/.env` and set `DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN`, and `API_PUBLIC_URL`. Copy `apps/web/.env.example` to `apps/web/.env`.
3. Run `npm install`.
4. Run `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`.
5. Run `npm run dev`.
6. Open `http://localhost:5173`; API health is at `http://localhost:4000/api/health`.

The seed creates sample furniture products and a development admin account only when `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` are explicitly set in `apps/api/.env`. Never use development credentials in production.

## Tavi AI shopping assistant
Tavi is a catalogue-grounded furniture shopping assistant exposed through `POST /api/assistant/chat`. It queries active products from PostgreSQL and provides only a bounded live catalogue context to the model. Only matching catalogue records are shown as product cards beneath a response. Tavi is instructed not to invent product specifications, prices, stock, warranties, delivery estimates or store policies, and it cannot place orders, take payments or access private customer/order information.

Set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` in the API service environment. The model key is read only by the API server and must never be prefixed with `VITE_` or added to frontend environment variables. The default model is `gpt-6.2-astra`. The API applies message-length validation and a per-IP rate limit. Chat transcripts are not written to the application database; the current browser session holds the displayed messages.

Tavi requires network access to the OpenAI Responses API. Without a valid server-side key, the endpoint returns an explicit service-not-configured response rather than a simulated answer.

## Payment configuration
### M-Pesa
Set the Daraja credentials, shortcode, passkey and a publicly reachable HTTPS callback URL. The callback URL must be registered in your Daraja app and include the configured secret query token. Keep that token private. The app creates a pending payment before requesting STK Push and marks it paid only after a successful Daraja callback whose checkout request ID matches the pending payment. Use sandbox first.

### Cards
Set Pesapal API 3.0 credentials, a registered IPN ID and a public callback URL. Register the IPN URL in Pesapal before submitting orders. The server obtains the transaction status from Pesapal before marking an order paid; browser redirects are never treated as proof of payment. Use the sandbox endpoints first.

### Delivery
The platform includes an internal delivery workflow: delivery fee calculation, address validation, shipment creation, courier assignment, dispatch, status history and tracking reference. Set the optional courier API variables and implement the provider-specific adapter in `apps/api/src/services/delivery.service.ts` when contracting a courier. No fake courier booking is reported as successful.

## Render deployment
Create a managed PostgreSQL database and an API Web Service from this repository.
- Root directory: repository root
- Build command: `npm install && npm run db:generate -w @tavuno/api && npm run build`
- Start command: `npm run start -w @tavuno/api`
- Set all required environment variables in Render. Set `NODE_ENV=production`, `WEB_ORIGIN` to the deployed frontend origin, `API_PUBLIC_URL` to the API origin, and `DATABASE_URL` to Render PostgreSQL's internal URL.
- The included `render.yaml` runs `npm run db:migrate -w @tavuno/api` as a pre-deploy command. If you configure the service manually, add the same pre-deploy command. Do not run destructive schema sync in production.
- Deploy the web app to Vercel with `VITE_API_URL` set to the Render API origin.
- Configure Daraja and Pesapal callbacks/IPN URLs to the public Render API endpoints.

## Security / production checklist
- Use strong unique secrets (32+ random bytes), HTTPS, production provider credentials and restricted database credentials.
- Set `WEB_ORIGIN` to one exact trusted origin. Do not use wildcard CORS.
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
