# All Seasons Z Car Booking

An independently deployable, server-rendered car booking enquiry application for Cloudflare Workers.

## Stack

- Hono + TypeScript, with server-rendered JSX (no client-side SPA framework)
- Cloudflare Workers
- Cloudflare D1 (SQLite relational database)
- Cloudflare Turnstile (optional bot verification)

This app lives in `apps/car-booking` and is intentionally isolated from the Laravel application at the repository root.

## Local development

Requirements: Node.js 20+, npm, and a Cloudflare account for remote deployment.

```sh
cd apps/car-booking
npm install
npx wrangler login
npx wrangler d1 create allseasonsz-car-booking
```

Copy the D1 database ID from the command output into `wrangler.toml`, replacing `REPLACE_WITH_D1_DATABASE_ID`.

Apply the schema locally and start the Worker:

```sh
npm run db:local
npm run dev
```

The local D1 database is created under Wrangler's local state. The first visit to `http://localhost:8787` renders the booking form. `/health` is a lightweight health check.

## Deploy

```sh
npm run db:remote
npm run deploy
```

Add a custom domain such as `booking.example.com` to the Worker in the Cloudflare dashboard, or configure the route using Wrangler. Keep the booking app on its own Worker and deployment pipeline.

## Turnstile

Create a Turnstile widget for the production booking hostname. Set the site key as a Worker variable named `TURNSTILE_SITE_KEY` and the secret as a Worker secret:

```sh
npx wrangler secret put TURNSTILE_SECRET_KEY
```

Without a secret configured, server-side Turnstile verification is skipped. Configure it before public production traffic.

## Data model

The initial migration creates a `bookings` table with:

- A unique human-readable booking reference
- An idempotency key to prevent duplicate inserts on client retries
- One-way and round-trip journey details
- Customer contact information
- Passenger and preferred vehicle details
- Booking status and timestamps
- Indexes for status/date and customer lookups

Booking enquiries start in `pending`. A submitted enquiry is **not** an automatically confirmed reservation.

## API

- `GET /` - SSR booking form
- `GET /health` - health check
- `POST /api/bookings` - validate and store a booking enquiry
- `GET /booking/:reference` - customer-safe acknowledgement page

The public endpoint validates all fields on the server, checks the request origin when present, uses a honeypot, and verifies Turnstile whenever a secret is configured.

## Production checklist

Before launch:

1. Create the production D1 database and apply migrations.
2. Configure the production Worker domain and environment variables.
3. Enable Turnstile and test both valid and invalid challenges.
4. Add an authenticated staff/admin workflow before exposing booking records or status changes. Do not expose D1 reads or booking management through unauthenticated routes.
5. Configure notification delivery (Cloudflare Queues plus an email provider) and alerting.
6. Add a retention policy, privacy notice, and operational backup/export process.
7. Run end-to-end tests using the actual business rules, locations, and booking fields supplied by the client.

The current branch establishes the isolated SSR booking intake foundation. It does not yet include staff authentication, an admin dashboard, pricing/availability logic, payment processing, or outbound email/SMS.
