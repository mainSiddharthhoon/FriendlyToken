# Project Retrospective

## 1. The hardest bug you hit, and how you found it

The hardest technical bug I hit happened after building dynamic Open Graph image generation in `src/app/reports/[public_id]/opengraph-image.tsx`. Unit tests in `tests/og/opengraph-and-metadata.test.ts` passed because they mocked `next/og`'s `ImageResponse`. When I ran a live smoke test against a real saved Supabase report (`next start`), the invalid-ID fallback URL returned a valid `38,587`-byte PNG, yet a genuine saved report crashed and closed the connection immediately. That split pointed away from Supabase or routing and toward the branch rendered only when `vm.available` is true.

Checking the server stderr showed Satori's strict layout error: `Expected <div> to have explicit "display: flex", "display: contents", or "display: none" if it has more than one child node.` At first I suspected the inline SVG logo or nested footer badge, then inspected every `<div>` in the saved-report branch. Line 175 rendered `{vm.annualSavingsText} estimated annual savings` inside a plain `<div>`. React turns an expression next to a string literal into two sibling child nodes, which browsers allow silently but Satori rejects during PNG layout.

Combining them into a single template string—``{`${vm.annualSavingsText} estimated annual savings`}``—preserved inline spacing and resolved the crash immediately. I also added a recursive `assertSatoriDivFlexInvariant` check to `tests/og/opengraph-and-metadata.test.ts` so mocked tests catch this class of failure before runtime, then re-ran `next start` and visually inspected the rendered `57,955`-byte PNG to confirm zero clipping or layout defects.

As a separate operational hurdle (not a code bug), finding a suitable free custom domain for Resend proved difficult during launch prep. I eventually purchased a custom domain, verified it for Resend, and successfully tested transactional report emails to both my own inbox and my brother's inbox.

## 2. A decision you reversed during the week, and what changed your mind

Midway through the build, I reversed my initial direction for the landing page and results presentation. My first redesign aimed for a sweeping editorial showcase inspired by developer-infrastructure marketing sites: multiple explanatory sections, feature storytelling, internal engine labels like `COE v1.2`, batch+cache enum flags such as `NOT_APPLICABLE`, quality codes like `GOOD_ENOUGH` and `CHEAPEST_THAT_WORKS`, and dense technical audit notes visible by default on saved reports.

Reviewing the actual pages as a visitor changed my mind. The interface looked like a technology blog and developer documentation dump rather than a fast, practical cost utility. Someone arriving from GitHub or Reddit does not want to read paragraphs explaining how an engine works before checking their API spend; they want to enter a workload, see what changes save money, understand why, and decide whether to trust the estimate.

I stripped out repetitive marketing sections, simplified the navigation bar to direct tool actions (`Optimiser`, `Models & prices`, `Sample report`, `Analyse my costs`), moved technical details behind expandable disclosures (`View calculation details`), and introduced `src/lib/reports/plain-english.ts` to translate enum labels and repeated caching notes into concise everyday language on both live results and public saved reports. Earlier in the project I also rejected additive lever-savings math in favour of mutually exclusive Downgrade versus Routing competition, even though it was harder to implement, because double-counting would destroy user trust. That UI reversal made FriendlyToken noticeably faster to grasp without removing any deterministic precision or audit transparency.

## 3. How your intake prompt evolved

The intake prompt (`src/lib/intake/prompt.ts`) lives in one primary Git commit (`e66d4a7`) alongside `src/lib/intake/normalize.ts` and `src/lib/validation/intake-schema.ts`, rather than a multi-week chain of rewrites—so I want to describe what actually changed during design and testing honestly. The biggest challenge came from the gap between natural developer phrasing and strict catalogue IDs. A realistic prompt such as *"We run a customer support assistant using GPT-6 Astra with about 200,000 requests a month, long system prompts, and overnight ticket tagging"* breaks a naive extraction prompt in three ways: `"GPT-6 Astra"` omits the exact catalogue slug (`gpt-6.3-astra`), qualitative clues like `"long system prompt"` lack explicit token counts, and `"overnight"` implies batch eligibility without stating a percentage.

Early assumptions that `responseMimeType: "application/json"` and exact model IDs alone would produce safe inputs were insufficient. I addressed this by injecting all 27 active `MODEL_REGISTRY` entries directly into `INTAKE_SYSTEM_PROMPT`, lowering `temperature` to `0.1`, adding four-bucket provenance (`suppliedFields`, `inferredFields`, `missingFields`, `uncertainFields`), stripping accidental markdown code fences (`stripJsonCodeFences`), and building `CURATED_MODEL_ALIASES` in `normalize.ts` so shorthand names like `"GPT-6 Astra"` resolve cleanly **only while forcing `needsModelReview: true`**. Most importantly, `validateIntakeExtractionResponse` rejects missing required numeric fields outright instead of silently defaulting them to `0` (`tests/intake/intake-and-api.test.ts` #7), and `ExtractedWorkloadReview` blocks `POST /api/optimize` until the user reviews and edits the values.

## 4. How you used AI coding tools

I used AI coding assistants (Antigravity) extensively throughout the week for repository scaffolding, component implementation, deterministic engine wiring, test generation, refactoring, and documentation drafting. I explicitly did **not** trust AI outputs with unverified pricing numbers, benchmark scores, live environment secrets, real email-delivery claims, or customer interviews. Every model rate and task-tier placement in `PRICING_SOURCES.md` and `MODEL_TIERS.md` traces to cited official pricing pages or independent benchmarks checked on `2026-12-17`, and every calculation runs in deterministic TypeScript rather than through Gemini.

I also caught concrete mistakes produced during AI-assisted coding by verifying against real builds, strict types, and live smoke tests:

- **Mocked OG test blind spot:** The generated `opengraph-and-metadata.test.ts` mocked `ImageResponse` and reported green even though real Satori crashed on two sibling text nodes inside a `<div>`—only caught during a live `next start` smoke test.
- **Test mock self-interference:** In `tests/leads/price-monitoring.test.ts`, mocking `@/lib/price-alerts/monitor` at module top level accidentally mocked the direct unit-test import until I switched to `vi.importActual`.
- **UTC timezone boundary slip:** The first version of `normalizeUtcDateKey` in `apply-conditional-pricing.ts` sliced `.slice(0, 10)`, which would have activated `2027-01-01` pricing early on `"2027-01-01T00:30:00+05:30"` (`2026-12-31` UTC).
- **Type and copy mismatches:** Caught `"flagship"` instead of `"frontier"` in `ModelTier`, `"summarization"` instead of `"summarisation"` in tests, and stale `engine_version: "1.2.0"` prose in `TESTS.md`.

Manual verification—configuring the purchased domain in Resend and sending real report emails to my own and my brother's inboxes—confirmed what mocks could not.

## 5. Self-ratings (1–10)

- **Discipline — 8/10:** I kept steady, meaningful commits across multiple days (`BUILD_LOG.md`, Conventional Commits, green CI), though deployment and the three real customer interviews remain incomplete before the deadline.
- **Code quality — 7/10:** The TypeScript modules, validation boundaries, server-only guards, and 64 automated tests are clean and readable, though I leaned heavily on AI assistance and still have room to internalize deeper Next.js App Router patterns independently.
- **Design sense — 8/10:** Reversing the cluttered first layout into a focused warm-ivory and burgundy tool improved clarity and mobile responsiveness noticeably.
- **Problem-solving — 8/10:** Tracing live runtime failures like Satori's flex rule, Supabase's `/rest/v1/` suffix (`PGRST125`), and CI's missing `next typegen` step showed solid systematic debugging.
- **Product thinking — 7/10:** Positioning FriendlyToken as a free, deterministic, no-login utility with honest `< $50` alerts and privacy-safe sharing makes sense, yet lacking completed customer interviews means core assumptions remain unvalidated hypotheses.

Overall, building FriendlyToken substantially improved my practical understanding of Next.js and taught me how to configure Continuous Integration with automated ESLint, type-checking, tests, and builds. Given what I knew on day one, I would follow essentially the same approach again—just executing faster with what I learned. Considering my current experience level, I am genuinely proud of what I shipped.
