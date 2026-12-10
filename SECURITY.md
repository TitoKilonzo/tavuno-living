# Security policy

Report suspected vulnerabilities privately to the store operator. Do not include production secrets, customer personal data or payment data in issue trackers.

The application uses Argon2id password hashing, short-lived signed sessions in HttpOnly cookies, exact-origin CORS, request origin checks, Helmet, bounded JSON request bodies, API rate limits, Zod input validation, role checks, server-side price calculation, conditional stock decrements and payment-provider reconciliation.

Before production launch, operators must set unique secrets, enforce HTTPS, restrict database/network access, enable managed backups, configure monitoring, review dependency advisories, test provider webhooks, enable administrator MFA, and complete a security review. Payment and courier provider credentials must never be committed to source control.


## Tavi AI data boundary
- `OPENAI_API_KEY` is API-server-only. Never place it in a `VITE_*` variable, browser bundle, source control, logs, or client-visible error response.
- Tavi receives only the user message, up to ten recent chat turns, and a bounded list of active catalogue products from the database. It does not receive accounts, addresses, orders, payment references, or shipment records.
- Tavi conversation text is not persisted by this application. Provider-side processing is subject to the configured AI provider's current terms and retention controls.
- The assistant is advisory. It cannot initiate checkout, payment, refunds, shipment changes, or account actions. Those remain explicit authenticated application workflows.
- The endpoint validates message length, limits history and applies per-IP rate limiting. Review production rate limits and provider spending limits before launch.
