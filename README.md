# FriendlyToken

FriendlyToken is a deterministic LLM cost analysis and optimisation platform. Users can enter workloads manually or describe them in plain English, review extracted parameters, and inspect mathematically defensible optimisation recommendations across 27 models and 7 providers.

## Current Scope

### Implemented

- **Editorial Product UI & Workload Builder**: Responsive landing experience, interactive multi-workload builder with inline model pricing (`$in / $out` per 1M tokens), collapsed advanced options, editable AI extraction review (`Confirm and analyse`), collapsible `Supported models & prices (27)` drawer, and GSAP animations respecting `prefers-reduced-motion`.
- **Deterministic Cost Optimisation Engine (`v1.3.0`, COE v1.2 spec + verified conditional pricing)**: Pure TypeScript engine in `src/lib/optimizer/` computing baseline spend, mutually exclusive model downgrade vs. small-model routing competition, prompt caching (`h = 0.85`), provider-specific batch discounts, cache/batch stacking checks (`VERIFIED`, `PROHIBITED`, `UNVERIFIED`, `NOT_APPLICABLE`), verified dynamic conditional pricing rules (`apply-conditional-pricing.ts`: OpenAI GPT-6 `> 272K`, Anthropic Haiku 5.5 `> 100K`, and date-gated Gemini `2027-01-01` / `2027-01-12`), and separate Meterline committed-capacity savings (`C_meterline = C_optimized * 0.80`). Historical saved reports preserve their original stored engine version (`1.2.0`).
- **Gemini Plain-English Intake (`POST /api/intake`)**: Server-side extraction via `gemini-3.5-flash-lite` into structured workload drafts with field-level `Inferred` / `Missing` / `Uncertain` provenance, model registry alias resolution, strict validation, rate limiting, and daily request/spend guardrails. Gemini never calculates prices or savings.
- **Authoritative Optimisation & Persistence (`POST /api/optimize`, `GET/POST /api/reports`)**: Server-side calculation paired with Supabase snapshot persistence (`reports` table) storing workload, pricing, and result snapshots alongside engine and catalogue versions.
- **Transactional Report Email, Public Reports & Dynamic OG Images (`POST /api/leads`, `/reports/[public_id]`, `/reports/[public_id]/opengraph-image`)**: Saves lead details in `leads` before sending a responsive HTML + plain-text report link via Resend, tracks delivery status atomically to block accidental duplicates, keeps saved reports accessible even if email delivery fails, renders privacy-safe plain-English snapshots at `/reports/[public_id]`, and generates dynamic `1200×630` PNG Open Graph cards (`summary_large_image`) from saved snapshots without exposing PII.
- **Price-Drop Alert Signup (`POST/DELETE /api/price-alerts`)**: Persists consented model-stack alert preferences in `public.price_alert_signups` with CSPRNG `unsubscribe_token`, duplicate prevention, stack updates, and unsubscribe/resubscribe handling.
- **Sample Report**: Illustrative fixture route at `/report/demo-saas-support`.

### Remaining Operational / Deferred Items

- **Automated price-monitoring scheduler**: Signups are persisted via `/api/price-alerts`, but background provider price monitoring and alert notification dispatch are **not** running yet (requires a scheduled monitoring job).
- **Live deployment & Resend domain verification**: Deploy to hosting (e.g., Vercel), verify your sending domain in Resend (SPF/DKIM), set production env vars, and check Lighthouse mobile scores on the deployed URL.

## Tech Stack

- **Framework**: Next.js `16.5.2` (App Router) & React `19.3.1`
- **Language**: TypeScript `^5`
- **Styling & Motion**: Tailwind CSS `4.3.3`, GSAP `^3.15.1` (`@gsap/react`)
- **Database**: Supabase (`@supabase/supabase-js` `^2.120.1`)
- **AI Intake**: Google Gemini (`gemini-3.5-flash-lite`, server-side REST)
- **Transactional Email**: Resend (`resend` SDK, server-side only)
- **Testing**: Vitest `^4.1.12` + `tests/validate-catalogue.mjs`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and set your local credentials:
   - Canonical URL: `NEXT_PUBLIC_APP_URL`
   - Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - Gemini intake: `GEMINI_API_KEY`, `LLM_INTAKE_MODEL`, `LLM_DAILY_REQUEST_LIMIT`, `LLM_DAILY_SPEND_CAP_USD`
   - Rate limiting: `RATE_LIMIT_WINDOW_SECONDS`, `RATE_LIMIT_MAX_REQUESTS`
   - Transactional email: `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (or `EMAIL_FROM`)

3. Apply the Supabase SQL migrations in order (`supabase/migrations/0001_initial_schema.sql`, `supabase/migrations/0002_lead_email_delivery.sql`, and optionally `supabase/migrations/0003_price_alert_unique_email.sql` for case-insensitive uniqueness enforcement on `price_alert_signups`).

4. Start the development server:

```bash
npm run dev
```

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Run Next.js in development mode |
| `npm run lint` | Run ESLint across the repository |
| `npm run typecheck` | Run `next typegen && tsc --noEmit` |
| `npm test` | Run Vitest suites (`vitest run`) and `node tests/validate-catalogue.mjs` |
| `npm run build` | Build production Next.js bundle |
| `npm run start` | Start built production server |

## Transactional Report Email & Public Reports

### Required Environment Variables

| Variable | Scope | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Server-only | Resend API key used exclusively inside `src/lib/email/provider.ts`. Never expose via `NEXT_PUBLIC_`. |
| `RESEND_FROM_EMAIL` (or `EMAIL_FROM`) | Server-only | Verified sender address (`reports@yourdomain.com` or `FriendlyToken <reports@yourdomain.com>`). Both names are supported. |
| `NEXT_PUBLIC_APP_URL` | Canonical base URL | Origin (or base URL) used to build `/reports/[public_id]` links inside transactional emails. |

### Sender Address & Canonical Base URL Configuration

1. **Sender address**: Verify your sending domain in Resend (SPF/DKIM DNS records) before enabling live production delivery, then set `RESEND_FROM_EMAIL` (or `EMAIL_FROM`) to an address on that verified domain. Do not claim production readiness until domain verification and deployment environment variables are complete.
2. **Canonical base URL**: Set `NEXT_PUBLIC_APP_URL` to your exact origin without a trailing slash (for example `http://localhost:3000` locally or `https://your-deployed-domain.example` in production). Report links are built deterministically in `src/lib/reports/public-report.ts` using `buildPublicReportUrl()`—no `localhost` or production domain is hardcoded in source code.

### How the Flow Works

1. `POST /api/optimize` runs COE v1.2 and persists the snapshot in `public.reports`, returning both internal `reportId` and shareable `publicId`.
2. When a visitor submits `Save & email this report`, `POST /api/leads` validates the input (`validateLeadSubmission`), enforces per-IP HMAC-SHA256 rate limiting (`enforceApiRateLimit` with fail-closed protection), and resolves the existing report row.
3. The server persists the lead row in `public.leads` and claims an atomic delivery state (`pending -> sending`) **before** calling Resend.
4. `sendSavedReportEmail` sends a clean responsive HTML email plus plain-text fallback with an `Idempotency-Key` containing only portfolio figures and the canonical `/reports/[public_id]` link (no marketing lists or promotional spam).
5. On success, `email_delivery_status` updates to `sent`. On failure, `email_delivery_status` records `failed` with a sanitized error string, the saved report stays accessible in Supabase, and the API returns `reportSaved: true`, `emailSent: false`, and the usable report link so the visitor can still open or retry sending.
6. Repeated submits for the same `(report_id, email)` when status is already `sent` or `sending` do not trigger duplicate Resend sends.
7. Visiting `/reports/[public_id]` (or `GET /api/reports?publicId=...`) loads only the allowlisted snapshot columns via `getPublicReportByPublicId` and `sanitizeForPublicReport`, never recalculates costs, and never exposes internal `reports.id`, emails, company names, roles, or spend bands.

### Testing Email Delivery Safely

- Automated tests under `tests/` use injected or mocked Resend clients and mocked Supabase responses—**no real emails are ever sent during automated tests**.
- Keep real `RESEND_API_KEY` values strictly in local `.env.local` or deployment secrets, never in source code, tests, or documentation.

## Decisions

1. **Deterministic COE v1.2 TypeScript engine instead of LLM math**: Gemini (`gemini-3.5-flash-lite`) handles only plain-English extraction and field provenance tagging; baseline spend, eligibility, caching, batching, downgrade/routing competition, and Meterline discounts run purely in deterministic TypeScript (`src/lib/optimizer/*`) so recommendations never fabricate prices.
2. **Mutually exclusive Downgrade vs. Routing competition**: Full-model downgrade (Plan B) and small-model routing split (Plan C) are evaluated independently across caching/batching Scenarios A–D rather than stacking both levers or assuming downgrade always wins.
3. **Strict unverified-floor rejection**: Candidates with `null` `maxOutputTokens`, unverified `minCacheTokens`, or `PROHIBITED`/`UNVERIFIED` batch+cache stacking are never approximated optimistically—preventing artificial savings claims.
4. **Mandatory Human Review Gate**: AI-extracted fields display explicit `supplied`, `inferred`, `defaulted`, and `uncertain` markers inside editable review cards (`Confirm and analyse`) before `POST /api/optimize` executes.
5. **Dual-layer abuse protection & graceful fallback**: Client IPs are HMAC-SHA256 hashed before DB-backed rate limiting (`increment_api_rate_limit`), and Gemini calls reserve/settle/release estimated spend against a hard `$5.00`/day (`500` requests/day) budget so manual optimisation stays usable even if AI intake is capped or offline.

## Documentation

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — System architecture, routes, and boundaries
- [`COST_OPTIMIZATION_ENGINE.md`](./COST_OPTIMIZATION_ENGINE.md) — Frozen COE Version 1.2 specification
- [`MODEL_TIERS.md`](./MODEL_TIERS.md) & [`PRICING_SOURCES.md`](./PRICING_SOURCES.md) — Model tiers and verified pricing catalogue (27 models, 7 providers)
- [`PROMPTS.md`](./PROMPTS.md) — Plain-English intake prompt and structured output schema
- [`TESTS.md`](./TESTS.md) — Verification suite documentation and golden test cases
- [`BUILD_LOG.md`](./BUILD_LOG.md) — Daily engineering log
