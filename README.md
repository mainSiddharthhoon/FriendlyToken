# FriendlyToken

FriendlyToken is a free, open-source LLM cost analysis and optimisation utility built for independent developers, indie builders, and small AI startup teams who pay for LLM APIs. Visitors can describe workloads in plain English or enter them manually, inspect deterministic savings across model downgrades, routing, prompt caching, and batch pricing across 27 models and 7 providers, and share privacy-safe reports without creating an account.

- **Repository:** https://github.com/mainSiddharthhoon/FriendlyToken
- **Deployed URL:** https://friendlytoken.vercel.app (live on Vercel, linked to `main` commit `2a9f157`; Supabase persistence, public reports, dynamic OG PNGs, Gemini key, and Resend sender env vars are configured in production).
- **CI status:** GitHub Actions CI (`.github/workflows/ci.yml`) passed on `main` commit `2a9f157` (`lint`, `typecheck`, `test`, and `build`).
- **Mobile Lighthouse (`https://friendlytoken.vercel.app`):** Performance **97**, Accessibility **100**, Best Practices **100**, SEO **100** (`FCP 1.0 s`, `LCP 1.0 s`, `TBT 190 ms`, `CLS 0`, `SI 1.7 s`).

## Screenshots & Demo Video

All screenshots below were captured directly from the live deployed site (`https://friendlytoken.vercel.app`) as clean viewport captures with zero browser chrome or personal data.

| Landing Page (`1440×900`) | Workload Builder & Plain-English Intake |
|---|---|
| ![FriendlyToken landing page](docs/screenshots/01-landing.png) | ![Workload builder and plain-English intake](docs/screenshots/02-workload-builder.png) |

| Live Results Breakdown (`/api/optimize`) | Public Sample Report (`/report/demo-saas-support`) |
|---|---|
| ![Optimisation results breakdown](docs/screenshots/03-results-breakdown.png) | ![Public sample report](docs/screenshots/04-sample-report.png) |

| Supported Models & Prices (`27` Models) | Mobile Landing (`390×844`) |
|---|---|
| ![Supported models and pricing browser](docs/screenshots/05-models-and-prices.png) | ![Mobile landing view](docs/screenshots/06-landing-mobile.png) |

- **Demo video:** [Watch the FriendlyToken demo (1:40)](https://drive.google.com/file/d/1NKFTGAIQHhGYMj6bkGs7a2ipz7TwnvEE/view?usp=drive_link) *(hosted on Google Drive).*

## What Is Implemented

- **Workload builder & persistence:** Multi-workload manual entry (up to 20 lines) across 27 active models and 7 providers (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `together`, `groq`), task types, quality requirements, repeated-prefix share, batch eligibility, `localStorage` draft persistence, and a collapsible `Supported models & prices (27)` browser.
- **Plain-English AI intake (`POST /api/intake`):** Server-side Google Gemini extraction (`gemini-3.5-flash-lite`) returning schema-validated JSON with field-level `supplied`, `inferred`, `missing`, and `uncertain` provenance tags, curated alias resolution with review flags, mandatory human editing (`Confirm and analyse`), and graceful fallback to manual input.
- **Deterministic cost engine (`v1.3.0`):** Pure TypeScript engine in `src/lib/optimizer/` implementing the frozen COE v1.2 spec plus 4 verified unconditional conditional pricing rules (`apply-conditional-pricing.ts`: Anthropic Haiku 5.5 `> 100K`, OpenAI GPT-6 `> 272K`, UTC date-gated Gemini 3.8 Flash `2027-01-01`, and Gemini 4 cache-write `2027-01-12` / `>= 4,096`). Competes Downgrade and Routing mutually exclusively, enforces `VERIFIED`/`PROHIBITED`/`UNVERIFIED`/`NOT_APPLICABLE` batch+cache stacking, applies the flat 20% Meterline assumption separately, and preserves historical `1.2.0` snapshots.
- **Results page:** Large monthly/annual cost metrics, per-line recommendations with top 3 model alternatives and trade-offs, comparison and savings-lever charts, expandable plain-English calculation details, honest `< $50/mo` price-alert signup, and `> $1,000/mo` Meterline CTA wired to report saving.
- **Lead capture, transactional email & abuse protection (`POST /api/leads`):** Saves lead details in Supabase before sending responsive HTML + plain-text report links via Resend with atomic delivery tracking and duplicate protection. A custom sending domain has been purchased and configured for Resend, and report emails have been successfully tested to two real inboxes (founder and brother; no addresses exposed). Broader production deliverability monitoring remains pending after deployment.
- **Public shareable reports & dynamic OG previews (`/reports/[public_id]`, `/reports/[public_id]/opengraph-image`):** Renders saved snapshots without recalculating, strips all email/company/role/internal ID fields, and generates `1200×630` PNG Open Graph cards (`summary_large_image`) separating core savings from the 20% Meterline assumption.
- **Price-drop alerts & catalogue monitoring (`POST/DELETE /api/price-alerts`, `/price-alerts/unsubscribe`, `GET/POST /api/cron/price-monitor`):** Stores consented model-stack preferences with CSPRNG unsubscribe tokens, scanner-safe unsubscribe confirmation, baseline pricing capture, SHA-256 deduplicated drop detection against `MODEL_PRICES`, and `CRON_SECRET`-authenticated cron dispatch. Monitoring stays inactive (`monitoringActive: false`) until migrations `0003`/`0004`, `CRON_SECRET`, and a scheduler are configured live.

## Quick Start

### 1. Install

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and populate your own values (never commit `.env.local` or expose server secrets):

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public / canonical URL | Base origin (no trailing slash) used for `metadataBase`, report links in emails, and unsubscribe URLs |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project origin |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Supabase service-role key for DB persistence, rate limits, and spend guard RPCs |
| `GEMINI_API_KEY` | Server-only | Google Gemini API key for `POST /api/intake` |
| `LLM_INTAKE_MODEL` | Server-only | Defaults to `gemini-3.5-flash-lite` |
| `LLM_DAILY_REQUEST_LIMIT` | Server-only | Daily intake request ceiling (default `500`) |
| `LLM_DAILY_SPEND_CAP_USD` | Server-only | Hard daily intake spend cap in USD (default `5.00`) |
| `RESEND_API_KEY` | Server-only | Resend API key used in `src/lib/email/provider.ts` |
| `RESEND_FROM_EMAIL` (or `EMAIL_FROM`) | Server-only | Sender address on a Resend-verified domain (both names supported) |
| `RATE_LIMIT_WINDOW_SECONDS` | Server-only | Rate-limit window length in seconds (default `60`) |
| `RATE_LIMIT_MAX_REQUESTS` | Server-only | Max requests per IP window for intake, leads, and alerts (default `10`) |
| `RATE_LIMIT_SALT` | Server-only (optional) | Dedicated HMAC-SHA256 salt for client IP hashing (falls back to `SUPABASE_SERVICE_ROLE_KEY`) |
| `CRON_SECRET` | Server-only | Bearer secret (`16+` random chars) required to enable `/api/cron/price-monitor` |

### 3. Apply Supabase Migrations

Run in Supabase SQL Editor in order:
1. `supabase/migrations/0001_initial_schema.sql` *(applied live)*
2. `supabase/migrations/0002_lead_email_delivery.sql` *(applied live)*
3. `supabase/migrations/0003_price_alert_unique_email.sql` *(created; confirm/apply live — 0 duplicate rows exist)*
4. `supabase/migrations/0004_price_alert_monitoring.sql` *(created; not yet applied live — required for baseline price-drop monitoring)*

### 4. Run Locally

```bash
npm run dev
```

Available scripts: `npm run lint`, `npm run typecheck` (`next typegen && tsc --noEmit`), `npm test` (`vitest run && node tests/validate-catalogue.mjs`), `npm run build`, and `npm run start`.

### 5. Deploy (e.g., Vercel)

1. Connect the GitHub repository (`main` branch) to Vercel or another Next.js 16-compatible Node host.
2. Add all required environment variables from the table above in the host's secret manager, setting `NEXT_PUBLIC_APP_URL` to the production `https://` origin and `RESEND_FROM_EMAIL` / `EMAIL_FROM` to your verified domain sender.
3. Apply pending SQL migrations `0003` and `0004` in Supabase SQL Editor.
4. Optionally configure a cron trigger (e.g., Vercel Cron or GitHub Actions schedule) calling `GET` or `POST /api/cron/price-monitor` with `Authorization: Bearer $CRON_SECRET` to enable catalogue-change price-drop alerts.
5. After deployment, verify `/`, `/reports/[public_id]/opengraph-image`, transactional email delivery, and mobile Lighthouse scores (`Performance >= 85`, `Accessibility >= 90`, `Best Practices >= 90`).

## Decisions

1. **Deterministic TypeScript cost engine instead of LLM math:** Gemini (`gemini-3.5-flash-lite`) is restricted strictly to plain-English workload extraction and provenance tagging; baseline spend, eligibility, caching, batching, downgrade/routing competition, conditional pricing cliffs, and Meterline assumptions execute purely in deterministic TypeScript (`src/lib/optimizer/*`). This prevents hallucinated pricing and keeps calculations repeatable and auditable without spending tokens on arithmetic.
2. **Mutually exclusive Downgrade vs. Routing competition:** Full-workload downgrade (Plan B) and small-model easy-request routing (Plan C) compete independently across caching/batching Scenarios A–D instead of stacking percentages or assuming downgrade always beats routing. That guarantees savings waterfalls reconcile cleanly with zero double-counting.
3. **Conservative `null` and stacking guards:** Models with unknown `maxOutputTokens`, unpublished `minCacheTokens`, or `PROHIBITED`/`UNVERIFIED` batch+cache stacking are never approximated optimistically. Missing task-specific quality evidence stays `undefined` rather than inheriting `providerTier`, avoiding inflated savings claims.
4. **Mandatory Human Review Gate on AI intake:** Extracted fields show explicit `supplied`, `inferred`, `missing`, and `uncertain` markers inside editable cards (`Confirm and analyse`) before `POST /api/optimize` executes. Combined with schema rejection and manual fallback, visitors stay accurate even when prompts are vague or AI intake is offline.
5. **Free, open-source utility & dual-layer abuse protection:** FriendlyToken is intentionally positioned as a free, no-login utility rather than a subscription SaaS (with optional future possibilities like community maintenance, voluntary donations, or an uncommitted MCP/skill interface). Because the intake endpoint is unauthenticated, HMAC-SHA256 rate limiting and atomic Postgres `$5.00`/day (`500` requests/day) budget reservation protect API keys while keeping deterministic calculations online if intake caps out.

## Documentation Index

- **Engineering:** [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`BUILD_LOG.md`](./BUILD_LOG.md) · [`RETRO.md`](./RETRO.md) · [`TESTS.md`](./TESTS.md) · [`PRICING_SOURCES.md`](./PRICING_SOURCES.md) · [`MODEL_TIERS.md`](./MODEL_TIERS.md) · [`PROMPTS.md`](./PROMPTS.md) · [`COST_OPTIMIZATION_ENGINE.md`](./COST_OPTIMIZATION_ENGINE.md)
- **Entrepreneurial:** [`GTM.md`](./GTM.md) · [`UNIT_ECONOMICS.md`](./UNIT_ECONOMICS.md) · [`CUSTOMER_CONVERSATIONS.md`](./CUSTOMER_CONVERSATIONS.md) · [`LANDING_COPY.md`](./LANDING_COPY.md) · [`METRICS.md`](./METRICS.md)
