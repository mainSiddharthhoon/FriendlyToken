# Unit Economics (`UNIT_ECONOMICS.md`)

> **Crucial Distinction:** FriendlyToken itself is designed to remain a **free, open-source utility**. It has **no subscriptions, no paid tiers, no lifetime licenses, and no feature gating**. Optional future sustainability mechanisms—voluntary donations, community maintainers, hosting/API credits, or a possible Meterline sponsorship—are unconfirmed possibilities, not committed funding.
>
> Below, **Part 1** covers FriendlyToken's actual free/open-source operating model. **Part 2** answers the assignment's fictional-company requirement by estimating what a converted customer could be worth to **Meterline** using explicitly labelled hypothetical assumptions.

---

## Part 1 — FriendlyToken's Actual Operating Model (Free & Open Source)

- **Revenue model:** `$0` charged to users. No paywalls, trials, or enterprise gates.
- **Direct variable cost per visitor:**
  - Deterministic calculation (`POST /api/optimize`): `~$0` (pure TypeScript compute on serverless free/hobby tier).
  - Plain-English intake (`POST /api/intake`): hard-capped at **`$5.00`/day** (`500` requests/day max) via Postgres budget RPCs (`gemini-3.5-flash-lite` typically costs `<$0.002` per extraction).
  - Hosting, Supabase, Resend, and domain: low hobby-tier baseline plus one modest annual custom domain cost.
- **Sustainability options (none confirmed):** Voluntary donations, open-source contributor maintenance, donated API/hosting credits, or sponsorship from a company like Meterline.

---

## Part 2 — Hypothetical Value of a Converted Customer to Meterline *(Fictional Assumptions)*

*Every number below is an explicit planning assumption for the fictional company Meterline—not real revenue, contracts, or traction.*

### Assumed Customer Value (LTV)

Assume Meterline targets teams spending `~$10,000/month` on list-price LLM APIs (their `> $1,000/mo` savings tier) and routes/resells committed capacity at a 20% customer discount (`$8,000/month` customer bill):

- **Meterline net margin on routed/committed spend (assumed):** `12%` gross margin over upstream wholesale cost = **`$960/month`** gross profit (`$11,520/year`).
- **Average customer lifetime (assumed):** `24` months (`~4.2%` monthly churn on annual/multi-quarter committed contracts).
- **Hypothetical Customer LTV:** `$960 × 24 =` **`$23,040`** gross profit per converted customer (`$192,000` cumulative billings, `$96,000` annualized run-rate billing).

### Channel Acquisition Cost (CAC) for GTM Channels

Because FriendlyToken has **`$0` paid media budget**, cash CAC is near zero—so we measure **fully loaded CAC** by valuing founder/contributor time conservatively at `$50/hour`:

| Organic Channel | Hours / Month | Time Cost | Expected Reports / Mo | Est. Cash + Time Cost / Report |
|---|---:|---:|---:|---:|
| GitHub / OSS catalogue maintenance | 6 hrs | `$300` | 30 | `$10.00` |
| Reddit / HN technical posts | 6 hrs | `$300` | 45 | `$6.67` |
| LinkedIn & college/dev networks | 4 hrs | `$200` | 15 | `$13.33` |
| Word of mouth / shared report links | 2 hrs | `$100` | 20 | `$5.00` |
| **Blended organic total** | **18 hrs** | **`$900`** | **110** | **`~$8.18`** |

Add `~$150/mo` variable infra/LLM/email ceiling (worst-case `$5/day × 30` capped intake, likely far lower): total cost `≈ $1,050/month` → **`~$9.55` per generated report**.

### Funnel Conversion Math Needed for Profitability

Suppose Meterline spends `~$1,050/mo` operating/supporting the tool plus **`$1,500`** average sales-engineering cost per closed customer:

- **Illustrative funnel:** `100` saved reports → `8%` click Meterline CTA / book a call (`8` qualified calls) → `15%` close rate (`1.2` paying customers).
- **Cost to produce 100 reports:** `~$955` + `1.2 × $1,500` sales cost = **`$2,755` total acquisition cost** for `1.2` customers → **`~$2,296` blended CAC** (well under `$23,040` LTV; **`~10:1` LTV:CAC**, **`~2.4` month payback**).
- **Breakeven floor:** Even at half that efficiency (**`2%` report → call** and **`10%` call → customer** = `0.2%` overall = `1` customer per `500` reports), CAC is `500 × $9.55 + $1,500 = $6,275`, still `3.7×` below `$23,040` LTV (`~6.5`-month payback).

### What Must Be True for $1M ARR in 18 Months

Here, define ARR conservatively as **Meterline gross profit ARR** (`$11,520/customer/year`):

- **Customers needed:** `$1,000,000 ÷ $11,520 ≈` **`87` net active customers** in 18 months (`~5` new customers/month after accounting for modest churn).
- At a `1.2%` report-to-customer rate (`8%` → call, `15%` → close), Meterline needs **`~420` qualified saved reports/month** (`> $1,000/mo` savings tier) consistently—meaning roughly **`1,500–2,500` total completed analyses/month** assuming only ~20–30% come from high-spend teams.
- *Revenue-based note:* If ARR meant top-line customer billings (`$96,000/year` each), `$1M` would require only `~11` customers—much easier, though gross profit determines actual business sustainability.
- **Core requirement:** FriendlyToken's organic launch alone cannot sustain `~2,000` analyses/month; Meterline would need compounding SEO/sharing loops, direct outbound audits using the Meterline-only channel, and genuinely verified provider savings that survive engineering scrutiny.
