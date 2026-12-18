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
- **Report Persistence (`reports.ts` + `reports`)**: Stores authoritative workload snapshots, engine results, pricing catalogue metadata, and timestamps on Supabase without capturing emails or generating public share URLs in Phase 2.

---

## 2. Phase Scope Boundaries
- **Included in Phase 2**: Complete COE v1.2 calculation engine, server-side Gemini workload extraction with review gate, Supabase snapshot persistence, rate limits, daily LLM spend cap, animated GSAP editorial frontend, automated test suites.
- **Explicitly Deferred to Phase 3**: Resend transactional email delivery, email/lead capture persistence (`leads` & `price_alert_signups`), automated price-drop notifications, and dynamic public `/report/[publicId]` share URL generation (existing `/report/demo-*` routes display illustrative demo fixtures only).
