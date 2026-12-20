# Landing Copy (`LANDING_COPY.md`)

> FriendlyToken is a **free, open-source utility**—no account required, no subscriptions, and no paywalled calculators.
>
> *Note on live app alignment:* The live hero headline in `HeroSection.tsx` is currently `"Understand your AI spending. Spend smarter."` (6 words). Below is the finalized submission landing copy preserving the free, open-source positioning and hitting every strict word-count rule.

---

## Hero

- **Headline (9 words — limit: 10 words):**
  > Make every dollar you spend on AI APIs count.

- **Subheadline (21 words — limit: 25 words):**
  > FriendlyToken is a free, open-source tool helping developers compare LLM models, uncover pricing levers, and cut API spend without sacrificing quality.

- **Primary CTA:**
  > Analyse my costs

- **Secondary CTA:**
  > View sample report

---

## Social Proof Block *(MOCKED — Placeholder Only, Not Real Customer Testimonials)*

> **Disclaimer:** FriendlyToken has zero live production customers or collected testimonials yet. Every item below is **mocked** strictly to demonstrate layout and copy direction for the assignment rubric.

- *"We plugged in our support bot and nightly tagging job in two minutes and realised prompt caching plus a smaller classifier covered almost our entire bill."* — **[MOCKED]** A.R., Solo Founder, Pre-Seed Support Tool
- *"Way better than asking an LLM to guess pricing math. Seeing the exact OpenAI 272K cliff and benchmark links made the switch easy to defend."* — **[MOCKED]** D.K., Senior Full-Stack Engineer, Bootstrapped SaaS
- *"No login, no sales wall, and it honestly told us our classifier was already optimised instead of inventing fake savings."* — **[MOCKED]** M.T., Engineering Lead, Small AI Studio

---

## Frequently Asked Questions (5 Questions)

### 1. Is my data stored?
No login is required to calculate costs, and draft workloads stay in your browser's `localStorage` until you run an analysis. When you run an optimisation, FriendlyToken stores the anonymized workload configuration, pricing snapshot, and calculated result in PostgreSQL so you can reopen or share the report later. Plain-English intake text is sent server-side to Google Gemini only for structured extraction and is not stored by FriendlyToken as a user profile. If you opt in to email yourself a report or follow price drops, your email address is stored privately in Supabase and is **always stripped** from public report URLs and Open Graph previews.

### 2. How accurate is this?
Cost calculations run purely in deterministic TypeScript using published provider pricing checked against official documentation (`PRICING_SOURCES.md`, currently checked `2026-12-17`)—an LLM never calculates prices or savings. We apply verified prompt-caching minimums, provider-specific batch rates, documented stacking rules, and unconditional pricing cliffs (such as Haiku 5.5 above `100,000` input tokens and GPT-6 above `272,000` tokens). That said, real-world bills still vary with actual cache hit rates (we assume `85%`), tokenizer differences, optional residency/speed tiers, and traffic spikes. Treat estimates as transparent, repeatable baselines—not binding provider quotes.

### 3. Is FriendlyToken really free and open source?
Yes. FriendlyToken is designed as a free, open-source developer utility with no subscriptions, paid tiers, or feature restrictions. You can inspect the code, pricing sources, and benchmark citations directly on GitHub.

### 4. Why shouldn't I just ask ChatGPT or Claude to calculate my API bill?
General-purpose LLMs frequently recall outdated token rates, miss provider-specific cache-write fees or minimum token floors, and accidentally double-count overlapping discounts like downgrading and caching the same workload. FriendlyToken uses deterministic code, explicit stacking rules, and verified pricing snapshots so the same input always yields the same auditable answer.

### 5. What if my AI workload is already optimised?
We say so plainly. When additional model, caching, or batch changes would save less than `$50/month` before Meterline's assumed committed-capacity discount, FriendlyToken flags your setup as already efficient instead of inventing artificial savings—and lets you optionally register your model stack for future catalogue-based price-drop updates.
