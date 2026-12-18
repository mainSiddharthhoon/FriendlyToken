# FriendlyToken

FriendlyToken is a deterministic LLM cost analysis and optimisation platform. Users can enter workloads manually or describe them in plain English, review extracted parameters, and inspect mathematically defensible optimisation recommendations across 27 models and 7 providers.

## Current Scope

### Implemented (Phase 1 & Phase 2)

- **Editorial Product UI & Workload Builder**: Responsive landing experience, interactive multi-workload builder with inline model pricing (`$in / $out` per 1M tokens), collapsed advanced options, editable AI extraction review (`Confirm and analyse`), collapsible `Supported models & prices (27)` drawer, and GSAP animations respecting `prefers-reduced-motion`.
- **Deterministic Cost Optimisation Engine (`COE v1.2`)**: Pure TypeScript engine in `src/lib/optimizer/` computing baseline spend, mutually exclusive model downgrade vs. small-model routing competition, prompt caching (`h = 0.85`), provider-specific batch discounts, cache/batch stacking checks (`VERIFIED`, `PROHIBITED`, `UNVERIFIED`, `NOT_APPLICABLE`), and separate Meterline committed-capacity savings (`C_meterline = C_optimized * 0.80`).
- **Gemini Plain-English Intake (`POST /api/intake`)**: Server-side extraction via `gemini-3.5-flash-lite` into structured workload drafts with field-level `Inferred` / `Missing` / `Uncertain` provenance, model registry alias resolution, strict validation, rate limiting, and daily request/spend guardrails. Gemini never calculates prices or savings.
- **Authoritative Optimisation & Persistence (`POST /api/optimize`, `GET /api/reports`)**: Server-side COE v1.2 execution paired with Supabase snapshot persistence (`reports` table) storing workload, pricing, and result snapshots alongside engine and catalogue versions.
- **Sample Report**: Illustrative report route at `/report/demo-saas-support`.

### Deferred to Phase 3

- Transactional email delivery and lead / price-alert signups (`RESEND_API_KEY`, `/api/leads`).
- Dynamic public shareable `/report/[publicId]` URL generation and token sharing.

## Tech Stack

- **Framework**: Next.js `16.5.2` (App Router) & React `19.3.1`
- **Language**: TypeScript `^5`
- **Styling & Motion**: Tailwind CSS `4.3.3`, GSAP `^3.15.1` (`@gsap/react`)
- **Database**: Supabase (`@supabase/supabase-js` `^2.120.1`)
- **AI Intake**: Google Gemini (`gemini-3.5-flash-lite`, server-side REST)
- **Testing**: Vitest `^4.1.12` + `tests/validate-catalogue.mjs`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and set your local credentials:
   - App: `NEXT_PUBLIC_APP_URL`
   - Supabase: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - Gemini intake: `GEMINI_API_KEY`, `LLM_INTAKE_MODEL`, `LLM_DAILY_REQUEST_LIMIT`, `LLM_DAILY_SPEND_CAP_USD`
   - Rate limiting: `RATE_LIMIT_WINDOW_SECONDS`, `RATE_LIMIT_MAX_REQUESTS`
   - *(Phase 3, leave empty for now)*: `RESEND_API_KEY`, `EMAIL_FROM`

3. Ensure the Supabase schema from `supabase/migrations/0001_initial_schema.sql` is applied.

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
