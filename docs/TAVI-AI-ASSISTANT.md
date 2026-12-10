# Tavi AI shopping assistant

Tavi is the customer-facing furniture guide for Tavuno Living.

## Current behaviour

- The web app opens a fixed chat panel from the Tavi launcher.
- The browser sends a validated message and at most ten recent turns to `POST /api/assistant/chat`.
- The API performs a bounded search across active catalogue products and includes no customer accounts, addresses, orders, payments or shipment records in the model context.
- Matching catalogue records are returned alongside the answer so the interface can show real product cards and offer add-to-bag actions.
- Tavi is read-only. It cannot create orders, accept payments, modify stock, issue refunds or change shipments.
- Chat content is not persisted in the Tavuno Living database.

## Configuration

API service environment variables:

```dotenv
OPENAI_API_KEY=your-server-side-provider-key
OPENAI_MODEL=gpt-6.2-astra
```

Keep these variables in Render's API service secrets. Never prefix the key with `VITE_`, place it in web environment configuration, commit it, or return it to the browser. The provider request uses the OpenAI Responses API.

## Guardrails

Tavi must treat the live catalogue as the only source of product-specific facts. Missing product dimensions, material specifications, delivery estimates, return windows, discounts, warranties and ratings must be described as unavailable, not guessed. All prices are sourced from the database and displayed in KES. Customer actions remain inside the normal authenticated application workflows.

The endpoint enforces a 1,200-character message limit, at most ten history turns, a per-IP rate limit, a bounded catalogue query and a 22-second upstream timeout. Provider keys and raw provider errors are not returned to clients. The application does not persist the chat transcript.

## Launch checklist

- Set a valid OpenAI API key and supported model in the API service only.
- Confirm the chosen model is enabled for the provider project and configure provider-side spend/usage limits.
- Test grounded answers for price, stock, missing dimensions, unavailable items, and product comparisons against the seeded catalogue.
- Test refusal to reveal private order/customer data and refusal to accept payment credentials or M-Pesa PINs.
- Test rate limiting, invalid payloads, provider timeout, provider quota errors, and a missing API key.
- Add human support hand-off details and approved store policies before using Tavi for returns, warranties or delivery commitments.
- Review privacy notices and provider data-processing terms before public launch.
