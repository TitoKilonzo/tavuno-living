# Production readiness and operational notes

## Before accepting live orders
- Complete Daraja production onboarding and register the exact callback URL. STK Push is asynchronous; do not use the synchronous request response as proof of payment.
- Register the Pesapal IPN URL and use the returned IPN ID. Re-query transaction status from Pesapal on every notification; never trust a redirect query string.
- Confirm whether all prices include VAT, how refunds are handled, and the merchant settlement account. The sample catalogue stores integer minor units (KES cents) and displays whole KES.
- Configure a contracted courier API or operations process. The included shipment service provides shipment records, tracking codes, courier assignment and state transitions; external courier dispatch requires a provider-specific API contract.
- Add a real transactional email/SMS provider for order receipts, shipment updates, password reset and security alerts.
- Add password reset, email verification and administrator MFA before broad public launch.

## Reliability controls included
- Bounded pagination (`limit` max 50) on catalogue, customer and order list APIs.
- Database indexes for product status/category/search, user role, order status/date, payment reconciliation and shipment tracking/status.
- Transactional stock decrement with conditional `stock >= quantity` update to prevent overselling under concurrent checkout.
- Argon2id password hashes, HttpOnly cookies, JWT expiry, Helmet, exact-origin CORS allowlisting, origin checks on state-changing requests, body size limit, Zod validation and rate limits.
- Render Postgres connection pooling for runtime queries, plus a direct database URL reserved for Prisma migrations.
- Payment callbacks reconcile by provider transaction IDs; successful callback processing is idempotent.
- Shipment status transitions are validated and event history is persisted.

## Known launch gates
- Add payment retry/expiry and automated stock reservation release. Do not manually delete pending orders; implement a scheduled worker before high-volume launch.
- Configure external error tracking, structured logs, metrics, alerting, backups and restore tests.
- Configure the frontend and API on custom subdomains of the same parent domain so `SameSite=Lax` auth cookies are not dependent on cross-site third-party-cookie behaviour.
- Revisit API per-process rate limits before horizontally scaling; use a shared store such as Redis/Render Key Value for consistent limits across instances.
- Add automated API integration tests against an isolated PostgreSQL database, payment sandbox tests, accessibility checks and k6 load tests.
- Configure Cloudinary/S3 image storage and image upload validation for admin product management.
- Add courier partner adapter once provider credentials and API contract are available.

## Tavi AI launch gates
- Configure `OPENAI_API_KEY` and `OPENAI_MODEL` only on the API service; never expose provider secrets to the Vite/browser bundle.
- Confirm the provider account's model access and spend controls; monitor request volume and provider costs.
- Test catalogue grounding, missing-specification answers, prompt-injection attempts, private-data requests, timeouts and rate limits.
- Confirm customer privacy notices cover transmission of chat prompts and bounded catalogue context to the AI provider.
- Configure human support escalation before Tavi is allowed to discuss store policies, refunds, warranties or delivery commitments.
