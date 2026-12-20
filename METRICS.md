# Product Metrics (`METRICS.md`)

> **Status:** All metrics and thresholds below are **proposed instrumentation targets**, not actual traffic, conversion rates, or user statistics. FriendlyToken has not launched publicly yet.

## Why Not Daily Active Users (DAU)?

Developers audit their LLM API bills a few times a year—after a pricing change, a surprise invoice, or a new product launch—not every morning. Optimizing for DAU would reward noisy gimmicks instead of fast, trustworthy savings analyses.

## North Star Metric

**Monthly Completed Cost Analyses with Actionable Results (`optimization_completed`):** the count of server-calculated, non-demo portfolio runs finished per calendar month.

**Why it matters:** It measures real utility delivered—a developer brought actual workload numbers (manually or via reviewed plain-English intake) and received deterministic, auditable recommendations. Every downstream outcome (saved reports, organic shares, Meterline CTA clicks, and open-source adoption) starts only after a completed analysis.

## Three Input Metrics That Drive It

1. **Workload Completion Rate (`builder_started` → `optimization_completed`):** Percentage of visitors who touch a workload field or intake box and reach real results. Low completion flags form friction or confusing token inputs.
2. **Plain-English Intake Usability Rate (`intake_confirmed` ÷ `intake_submitted`):** Share of Gemini extraction attempts that pass schema validation **and** get confirmed after human review (tracked alongside `intake_fallback_manual` so AI failures never block completion).
3. **Report Save & Share Loop Rate (`report_shared_or_emailed` ÷ `optimization_completed`):** Share of completed runs where a visitor copies a public `/reports/[public_id]` link or emails themselves the saved snapshot. This measures trust and powers organic word-of-mouth growth.

Secondary open-source health signals (tracked separately on GitHub, not used as the North Star): repository stars, forks, PRs/issues reporting outdated rates, and—if ever built—future optional MCP/skill calls.

## What to Instrument First

Start with minimal, privacy-safe server events logged **without raw prompt text, emails, or company names**:
- `optimization_completed` (workload count, engine version, `>= $50` / `> $1,000` bucket, `is_demo: false`)
- `intake_submitted`, `intake_validated`, `intake_failed_fallback`, `intake_confirmed`
- `report_email_requested` and `report_email_sent` / `report_email_failed` (already reflected in `leads.email_delivery_status`)
- `meterline_cta_clicked`, `price_alert_saved`, and `public_report_viewed`

## What Number Would Make Us Change Direction

If, after the **first 100 completed analyses** (or 60 days post-launch), **`< 5%`** of visitors save/share a report **and** **`< 20%`** of plain-English intakes pass through to a completed calculation (or qualitative interviews show engineers still distrust automated recommendations), we would pause new feature work and rethink core intake UX, default estimation clarity, or benchmark transparency—not push harder on growth.
