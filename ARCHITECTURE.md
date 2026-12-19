# FriendlyToken System Architecture

FriendlyToken is a Next.js App Router (Next 16 + React 19 + TypeScript) financial analysis and LLM optimisation application implementing the deterministic **Cost Optimisation Engine Version 1.2** (`src/lib/optimizer/*`).

---

## 1. Architectural Layers

### Frontend (`src/app/*`, `src/components/*`)
- **Design System**: Editorial Warm Ivory (`#FAF7F2`) / Stone (`#F3EDE4`) alternating with Deep Burgundy (`#260614`) and Plum (`#1A040E`), paired with `Newsreader`, `IBM Plex Sans`, and `JetBrains Mono`.
- **GSAP Interactions**: Purposeful animation choreography with `@gsap/react` and `useReducedMotion()`, including hero entrance + SVG line drawing (`HeroSection`, `HeroPipelineDiagram`), workload card transitions (`WorkloadForm`), animated metric counters (`SummaryCards`), and waterfall/comparison bars (`CostComparisonChart`, `SavingsWaterfall`), alongside a collapsible 27-model pricing browser (`ModelCatalogBrowser`).
- **Workspace Flow (`OptimizerWorkspace`)**:
  1. `PlainEnglishInput` submits natural-language workload descriptions to `POST /api/intake`.
  2. `ExtractedWorkloadReview` enforces a mandatory Human Review Gate showing `supplied`, `inferred`, `defaulted`, and `uncertain` provenance tags with full inline editing before applying to the builder.
  3. `WorkloadForm` + `WorkloadLine` allow configuring up to 20 workload lines (with localStorage draft persistence) using `MODEL_REGISTRY` and shared validation rules (`src/lib/validation/workload-schema.ts`).
  4. Submitting calls `POST /api/optimize`, rendering genuine server-calculated results inside `ResultsSection`.

### Deterministic Cost Engine (`src/lib/optimizer/*`, `src/lib/assumptions/*`)
- `baseline.ts`: Exact uncached on-demand baseline monthly calculation.
- `eligibility.ts`: Enforces task-specific tiers (`taskTiers[taskType]`), `qualityRequirement`, verified `contextWindow` / `maxInputTokens` / non-null `maxOutputTokens`, and `providerLocked` bounds.
- `caching.ts` & `batching.ts`: Implement exact read/write prompt caching (enforcing non-null `minCacheTokens` floors) and cohort-isolated batch discounts (`VERIFIED` vs `PROHIBITED`/`UNVERIFIED` stacking rules).
- `scenarios.ts`: Evaluates Scenarios A–D (`NONE`, `CACHING`, `BATCH`, `CACHING_BATCH`) per model cohort.
- `downgrade.ts` & `routing.ts`: Compete full-workload replacement (Plan B) independently against small-model easy-request routing (Plan C) without ever stacking Downgrade + Routing together.
- `meterline.ts`: Applies the documented flat 20% (`* 0.8`) committed-capacity assumption strictly downstream of pre-Meterline savings.
- `optimizer.ts`: Reconciles per-workload and portfolio waterfalls sequentially (`Downgrade` or `Routing` -> `Caching` -> `Batch` -> `Meterline`) and applies strict `< $50` and `> $1,000` thresholds.

### AI Intake & Validation (`src/lib/intake/*`, `src/lib/validation/*`)
- `prompt.ts` & `provider.ts`: Server-only Gemini client (`GEMINI_API_KEY`, `LLM_INTAKE_MODEL`) restricted strictly to structured JSON extraction.
- `normalize.ts` & `intake-schema.ts`: Resolve exact IDs and curated aliases against `MODEL_REGISTRY`, flag ambiguous shorthands (`needsModelReview`), and reject malformed JSON, fabricated models, or out-of-range inputs.

### Security, Budget Guards & Supabase Persistence (`src/lib/security/*`, `src/lib/db/*`, `src/app/api/*`)
- **Rate Limiting (`rate-limit.ts` + `api_rate_limits`)**: Hashes client IPs with HMAC-SHA256 prior to calling Postgres RPC `increment_api_rate_limit`.
- **LLM Daily Spend Cap (`daily-spend-guard.ts` + `llm_daily_usage` / `llm_usage_events`)**: Reserves worst-case estimate atomically via `reserve_llm_budget` prior to Gemini execution, settles actual token spend via `settle_llm_budget`, releases via `release_llm_budget` on errors, and enforces `LLM_DAILY_REQUEST_LIMIT` (`500`) and `LLM_DAILY_SPEND_CAP_USD` (`$5.00`).
- **Report Persistence & Privacy (`reports.ts`, `leads.ts`, `price-alerts.ts`, `public-report.ts`)**: Stores authoritative workload snapshots, engine results (`1.3.0` for new runs; historical `1.2.0` snapshots preserved untouched), pricing catalogue metadata, and timestamps on `reports` (`0001_initial_schema.sql`); lead capture & atomic transactional email delivery state in `leads` (`0002_lead_email_delivery.sql`); and consented price-drop stack preferences with CSPRNG unsubscribe tokens in `price_alert_signups` (optional unique index `0003_price_alert_unique_email.sql`). Public lookups (`/reports/[public_id]`, `/reports/[public_id]/opengraph-image`, and `GET /api/reports?publicId=`) render saved snapshots strictly without recalculation and omit `reports.id`, email, company name, role, and spend band.
- **Transactional Email & OG Previews (`src/lib/email/*`, `/api/leads`, `opengraph-image.tsx`)**: Sends report links exclusively server-side through Resend (`RESEND_API_KEY`, `RESEND_FROM_EMAIL` / `EMAIL_FROM`, `NEXT_PUBLIC_APP_URL`) using HTML + plain-text templates and `Idempotency-Key` protection, preserving report access even on delivery failures. Generates `1200×630` PNG Open Graph cards via `next/og` `ImageResponse` separating core savings from the 20% Meterline assumption.
- **Conditional Pricing (`src/lib/pricing/apply-conditional-pricing.ts`)**: Evaluates verified unconditional prompt-length cliffs (`openai-gpt6-long-context-272k`, `anthropic-haiku-5-5-100k-cliff`) and UTC date-gated scheduled changes (`google-gemini-3-8-flash-scheduled-doubling-2027-01-01`, `google-gemini-4-scheduled-cache-write-2027-01-12`) across baseline, cache, batch, downgrade, and routing paths without mutating catalogue constants.

---

## 2. Phase Scope Boundaries
- **Implemented**: Deterministic calculation engine (`1.3.0`), server-side Gemini workload extraction with review gate, Supabase report/lead/price-alert persistence, rate limits, daily LLM spend cap, transactional Resend report emails, privacy-safe plain-English `/reports/[public_id]` pages, dynamic `1200×630` Open Graph image route, Meterline CTA scroll/focus integration, animated GSAP editorial frontend, and automated test suites.
- **Operational Dependency Pending**: Automated background provider price monitoring and alert notification dispatch (`price_alert_signups` records preferences honestly, but no cron/worker scheduler is running yet).
