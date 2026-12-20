# Go-To-Market Plan (`GTM.md`)

> **Status:** Pre-launch product hypothesis. FriendlyToken has no live user base, confirmed partnerships, external funding, or customer interview findings yet.

## Positioning

FriendlyToken is a free, open-source LLM cost calculator and optimisation utility—not a subscription SaaS product and not an AI wrapper that charges tokens to do arithmetic. It complements AI coding and chat assistants by giving developers repeatable, deterministic calculations grounded in published provider pricing and independent task benchmarks.

## Primary Target User *(Hypothesis)*

While FriendlyToken is useful for independent developers, hobbyists, individual builders, and small AI startups (with larger AI-intensive companies as a possible later audience), the narrow initial target segment for launch is:

**Job title & stage:** Solo full-stack developer or technical founder running a bootstrapped or pre-seed AI web app (1–3 engineers), spending roughly **$100–$2,000/month** across OpenAI, Anthropic, or Google APIs without a dedicated infra or FinOps engineer.

## The Moment They Need FriendlyToken

They just opened their monthly provider invoice after shipping a new feature or traffic spike—or added a prompt loop/classification job—and saw spend jump unexpectedly. Instead of reading seven pricing pages and guessing cache hit rates in a spreadsheet, they search queries like *"reduce OpenAI API bill"*, *"Claude vs GPT token cost calculator"*, *"prompt caching savings calculator"*, or *"cheaper alternative to [flagship model] for classification"*.

## Where They Spend Time Online

- **GitHub:** Open-source LLM SDKs, boilerplate repos, pricing reference repos, and awesome-lists.
- **Reddit:** `r/LocalLLaMA`, `r/OpenAI`, `r/ClaudeAI`, `r/SaaS`, and `r/SideProject`.
- **Developer forums & feeds:** Hacker News (`Show HN`), LinkedIn engineering/founder networks, and indie builder Discord communities.
- **Peer networks:** University engineering groups, hackathon alumni chats, and word of mouth between builders.

## Acquiring the First 100 Users in 30 Days ($0 Paid Budget)

No paid advertising budget is planned; distribution is strictly organic and community-led:

1. **Week 1 — Seed & feedback (target: 20 users):** Publish the clean open-source GitHub repo with verified `PRICING_SOURCES.md` and `MODEL_TIERS.md`, share a concise demo post in college/developer networks, and DM 10 builders who publicly discuss LLM costs to try their real stack and share honest feedback.
2. **Week 2 — Technical communities (target: 45 cumulative):** Post a transparent technical breakdown—not a sales pitch—on `r/SideProject`, `r/ClaudeAI`, and `r/OpenAI` comparing real caching floors, the Haiku `100K` cliff, and GPT-6's `272K` cliff, linking FriendlyToken as the free calculator.
3. **Week 3 — Launch post & social loop (target: 80 cumulative):** Submit a `Show HN` post and LinkedIn walkthrough showing a redacted sample report and its generated Open Graph savings preview card. Every saved share URL (`/reports/[public_id]`) serves as a lightweight word-of-mouth loop.
4. **Week 4 — Iterate & community utility (target: 100 cumulative):** Fix top friction points reported by early users, update the verified pricing catalogue if rates shift, and answer relevant developer threads with concrete calculation breakdowns rather than generic spam.

*(An optional future MCP server or AI skill that lets assistants invoke FriendlyToken's deterministic engine is an interesting possibility to widen discovery later, not a committed roadmap item.)*

## One Distribution Channel Only Meterline Could Use

In the fictional Meterline scenario, Meterline operates a routing gateway and sells committed-use capacity. Only Meterline could automatically turn **anonymized gateway traffic histograms** into one-click FriendlyToken audit links inside its outbound sales notes and free-tier dashboard—showing prospects their real monthly token profile pre-loaded with zero manual typing.

## What Good Week-1 Numbers Look Like *(Targets, Not Actuals)*

- **150–300** unique landing visits from developer communities and network posts.
- **25–40** completed cost analyses (`POST /api/optimize`).
- **8–15** saved or emailed reports (`/reports/[public_id]`).
- **3–5** genuine developer conversations or GitHub issues pointing out missing models or UX friction.
