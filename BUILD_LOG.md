## Day 1
2026-12-16
**Hours worked:** 3
**Shipped today:** Bootstrapped the Next.js + TypeScript repository for FriendlyToken, pushed the initial scaffold to GitHub, and finalized the deterministic Cost Optimisation Engine (COE) technical specification.
**Learned:** How provider-specific prompt caching (read/write rates and minimum token gates) and asynchronous batch processing interact, and why downgrade and routing must compete as mutually exclusive primary strategies to prevent double-counting.
**Stuck on:** Tightening edge cases in the COE spec—specifically cache+batch stacking rules, task-specific model tiers, and ensuring the <$50/month "already efficient" check runs on pre-Meterline savings.
**Tomorrow:** Add `.github/workflows/ci.yml`, compile verified pricing and benchmark tiers for 18+ models across 6 providers (`PRICING_SOURCES.md` and `MODEL_TIERS.md`), and build Stage 1–2 of the cost engine with automated tests.
