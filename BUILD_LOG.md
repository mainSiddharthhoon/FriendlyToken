## Day 1
2026-12-16
**Hours worked:** 3
**Shipped today:** Bootstrapped the Next.js + TypeScript repository for FriendlyToken, pushed the initial scaffold to GitHub, and finalized the deterministic Cost Optimisation Engine (COE) technical specification.
**Learned:** How provider-specific prompt caching (read/write rates and minimum token gates) and asynchronous batch processing interact, and why downgrade and routing must compete as mutually exclusive primary strategies to prevent double-counting.
**Stuck on:** Tightening edge cases in the COE spec—specifically cache+batch stacking rules, task-specific model tiers, and ensuring the <$50/month "already efficient" check runs on pre-Meterline savings.
**Tomorrow:** Add `.github/workflows/ci.yml`, compile verified pricing and benchmark tiers for 18+ models across 6 providers (`PRICING_SOURCES.md` and `MODEL_TIERS.md`), and build Stage 1–2 of the cost engine with automated tests.

## Day 2 — 2026-12-17
**Hours worked:** 4
**Shipped today:** Created the final Next.js App Router folder structure and root doc placeholders, configured the Supabase PostgreSQL schema (`0001_initial_schema.sql`), server-only admin client (`src/lib/db/client.ts`), and dev-only DB health endpoint (`/api/health/db` returning `connected: true`), updated `.env.example` / `.env.local` for Gemini (`gemini-3.5-flash-lite`), and integrated the `2026-12-17` research package (27 models across 7 providers, 27 pricing records, 20 conditional pricing rules, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `tests/validate-catalogue.mjs`).
**Learned:** How `server-only` prevents accidental client imports of the Supabase service-role client, how `null` output/cache limits and explicit batch+cache stacking statuses (`VERIFIED` / `PROHIBITED` / `UNVERIFIED` / `NOT_APPLICABLE`) protect the deterministic cost engine from silent miscalculation, and why DeepSeek/Groq catalogue gaps must remain unfabricated.
**Stuck on:** `tsc --noEmit` flagged `.ts` import extensions in the standalone validation runner (fixed by using `tests/validate-catalogue.mjs` with TypeScript transpilation), and ensuring `NEXT_PUBLIC_SUPABASE_URL` uses the base project URL rather than `/rest/v1/`.
**Tomorrow:** Implement the frozen COE Version 1.2 deterministic cost engine in `src/lib/optimizer/`, add automated optimizer and intake tests, and configure `.github/workflows/ci.yml`.
