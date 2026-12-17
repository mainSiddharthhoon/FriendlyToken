# FriendlyToken — Cost Optimisation Engine
## Version 1.2 — Final Implementation Amendments

**Status:** Frozen implementation specification  
**Replaces:** Corresponding sections of Version 1.1  
**Implementation language:** TypeScript

## Sections changed

| Section | Change |
|---|---|
| 3.2 | Separate provider tiers from task-specific quality tiers |
| 3.3 | Clarify task-specific quality classifications |
| 3.4 | Clarify combined pricing requirements |
| 5.1 | Update model and routing eligibility |
| 7 | Update primary-plan selection |
| 7.1 | Compare models using their cheapest valid configurations |
| 7.2 | Update routing eligibility and evaluation |
| 8.1 | Evaluate original, downgrade and routing plans |
| 8.3 | Add exact caching, batch and combined formulas |
| 8.4 | Define per-model-group scenario selection |
| 8.5 | Correct waterfall attribution, including negative savings |
| 10 and 10.1 | Separate portfolio savings thresholds |
| 11 | Update the output contract |
| 13 | Update the main optimisation algorithm |
| 15 | Expand automated tests to ten |

All other Version 1.1 sections remain unchanged.

---

# 3.2 Model Registry Schema

The model registry must distinguish between two different concepts:

1. Provider-tier classification: describes the model's position within its provider's catalogue.
2. Task-specific quality classification: describes its suitability for a particular workload.

These classifications must never be treated as interchangeable.

```ts
type ProviderTier = "flagship" | "mid" | "small";

type ModelTier = "frontier" | "mid" | "small";

type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

interface ModelDefinition {
  id: string;
  providerId: string;
  displayName: string;

  // Catalogue classification.
  // Used to verify provider coverage.
  providerTier: ProviderTier;

  // Task-specific quality classification.
  // A model may have different tiers for different tasks.
  taskTiers: Partial<Record<TaskType, ModelTier>>;

  // Tasks for which the model has evidence of suitability
  // for the easy-request subset used by model routing.
  routingEligibleTaskTypes: TaskType[];

  contextWindow: number;
  maxOutputTokens: number;

  officialDocumentationUrl: string;
}
```

### Important distinctions

`providerTier` is used only for:

- Verifying the six-provider by three-tier model coverage requirement.
- Identifying small-tier models that may be considered for routing.

`taskTiers` is used for:

- Full-workload model eligibility.
- Downgrade recommendations.
- Enforcing the user's quality requirement.

`routingEligibleTaskTypes` is used for:

- Establishing whether a small model is suitable for the easy-request subset of a task.
- Routing eligibility.

A model's provider catalogue position must not automatically determine its quality for a task.

Example:

A provider's flagship model might be mid-tier for simple classification, while its smaller model may be suitable for classification's easy-request subset.

These are separate judgements and must be represented separately.

---

# 3.3 Task-Specific Quality Tiers

Every model must have a task-specific quality classification where sufficient supporting evidence exists.

The quality requirement is evaluated using:

```ts
model.taskTiers[workload.taskType]
```

The rules are:

| User requirement | Eligible task tier |
|---|---|
| MUST_STAY_FRONTIER | frontier only |
| GOOD_ENOUGH | frontier or mid |
| CHEAPEST_THAT_WORKS | frontier, mid or small |

If:

```ts
model.taskTiers[workload.taskType] === undefined
```

the model must be rejected for full-workload eligibility with:

```text
TASK_TYPE_UNSUPPORTED
```

The absence of an entry must never be interpreted as permission to use the model.

Task-specific placements must be documented in `MODEL_TIERS.md`, with public benchmark, leaderboard or provider-documentation evidence.

A model may have different task tiers for different tasks.

---

# 3.4 Pricing Database: Combined Pricing Requirements

The pricing record must contain explicit capability and pricing information.

```ts
interface PricingRecord {
  modelId: string;

  inputPricePer1M: number;
  outputPricePer1M: number;

  supportsCaching: boolean;
  supportsBatch: boolean;
  canStackBatchAndCache: boolean;

  cache: {
    minCacheTokens: number;
    readPricePer1M: number;
    writePricePer1M: number;
    ttlSeconds: number;
    mode: "automatic" | "explicit";
  } | null;

  batch: {
    inputPricePer1M: number;
    outputPricePer1M: number;
  } | null;

  batchCache: {
    readPricePer1M: number;
    writePricePer1M: number;
  } | null;

  officialPricingUrl: string;
  checkedAt: string;
}
```

When batch and caching are combined:

- `canStackBatchAndCache` must be true.
- The combined cache-read and cache-write prices must be verified.
- Batch input and output prices must be available.
- The combined scenario must use the appropriate batch-plus-cache pricing.

If combined pricing is missing or unverified, reject the combined scenario.

Do not assume that two individually supported features can always be combined.

---

# 5.1 Eligibility Checks

Eligibility is evaluated differently for full-workload model replacement and routing models.

## A. Full-workload model eligibility

For downgrade or single-model replacement, check:

1. `model.taskTiers[workload.taskType]` exists.
2. Its task-specific tier satisfies `qualityRequirement`.
3. `inputTokens + outputTokens <= model.contextWindow`.
4. `outputTokens <= model.maxOutputTokens`.
5. Verified pricing exists.
6. Provider lock is respected.

If the task-specific tier is missing, reject with:

```text
TASK_TYPE_UNSUPPORTED
```

Other rejection reasons include:

```text
QUALITY_REQUIREMENT_NOT_MET
CONTEXT_WINDOW_EXCEEDED
MAX_OUTPUT_TOKENS_EXCEEDED
PRICING_UNAVAILABLE
PROVIDER_LOCK_RESTRICTED
```

The existing current model may still be used to calculate baseline spending using its verified pricing. Missing task-tier evidence for an existing model must not silently remove its current cost from the report. However, it must not become a new downgrade candidate without eligibility evidence.

## B. Routing model eligibility

Routing is different because the small model handles only the easy-request subset.

Do not apply the full-workload `taskTiers` quality filter to a routing candidate.

Instead, check:

```ts
model.providerTier === "small"
```

and:

```ts
model.routingEligibleTaskTypes.includes(workload.taskType)
```

Also enforce:

- Context-window limits.
- Maximum output-token limits.
- Verified pricing.
- Provider-lock restrictions.

The routing eligibility list must be backed by documented evidence that the model is suitable for the easy-request subset of the relevant task.

Routing must remain disabled for:

```text
MUST_STAY_FRONTIER
```

The routing model does not need to qualify for the entire workload's quality requirement because it is not handling the complex-request portion.

---

# 7. Primary Optimisation Strategy

The engine evaluates three mutually exclusive primary plans:

1. Original model.
2. Single-model replacement (downgrade).
3. Model routing.

Downgrade and routing can never be combined within the same plan.

However, the engine must evaluate both strategies independently when they are eligible.

**Do not skip routing merely because a cheaper single-model replacement exists.**

A routed configuration may have a lower total cost than a full-model replacement after taking caching, batch pricing and traffic distribution into account.

Each primary plan receives its own secondary caching and batch evaluation.

The selected plan is the valid configuration with the lowest total monthly cost.

## 7.1 Single-Model Replacement (Downgrade)

Do not select a downgrade model based only on its normal input and output prices.

For every eligible single-model candidate:

1. Check task-specific quality eligibility.
2. Check context and maximum output limits.
3. Check provider-lock restrictions.
4. Load verified pricing.
5. Calculate its no-optimisation cost.
6. Calculate its caching-only cost where valid.
7. Calculate its batch-only cost where valid.
8. Calculate combined caching and batch cost where stacking is verified.
9. Select the cheapest valid configuration for that model.

Define:

```text
C_best(model) =
    minimum monthly cost among that model's valid scenarios
```

Evaluate the current model using the same process:

```text
C_current_best =
    C_best(current model)
```

A single-model replacement is considered a valid downgrade only when:

```text
C_best(candidate model) < C_current_best
```

This is an effective-cost comparison, not a list-price comparison.

A replacement model may have a higher normal token price but still produce a lower total monthly cost because of its caching or batch pricing.

Among all eligible downgrade candidates, select the model with the lowest valid optimised monthly cost.

If no candidate is cheaper than the current model's best valid configuration, no downgrade recommendation is generated.

### Model alternatives ranking

The top three alternatives must be ranked using:

```text
C_best(candidate model)
```

Do not rank them solely by normal input price.

The alternatives must:

- Be eligible for the task.
- Pass token-limit checks.
- Respect provider lock.
- Include at least one cheaper same-provider option when such an eligible option exists.
- Be supplemented by the cheapest eligible cross-provider alternatives.

Do not include an ineligible model to fill an empty position.

Each alternative should display its best estimated monthly cost and the optimisation configuration used to obtain that estimate.

## 7.2 Model Routing

Routing is evaluated independently of full-workload downgrade.

The engine must generate routing candidates when all of these conditions are satisfied:

1. `qualityRequirement !== "MUST_STAY_FRONTIER"`.
2. The candidate has `providerTier === "small"`.
3. Its `routingEligibleTaskTypes` includes the workload task.
4. Context-window and output-token limits are satisfied.
5. Verified pricing exists.
6. Provider lock is respected.

The easy-request share is determined using the documented routing assumption in:

```text
lib/assumptions/routing-rules.ts
```

The assumption must be visible in the result.

For each eligible small routing model, calculate the complete routed cost, including available caching and batch options for both model groups.

A routing candidate is valid as an optimisation only when:

```text
C_best(routing plan) < C_current_best
```

The cheapest valid routing plan becomes the routing candidate.

If no routing candidate beats the current model's best valid configuration, routing is not recommended.

### Routing calculation

Let:

- `R` = monthly requests.
- `q` = assumed easy-request share.
- `R_easy` = requests sent to the small model.
- `R_complex` = requests retained by the original model.

```text
R_easy = R * q

R_complex = R * (1 - q)
```

Base routed cost:

```text
C_routing_base =

C_original_model(R_complex)

+

C_small_model(R_easy)
```

Use each model's own verified pricing.

For Version 1.2, both groups use the workload's supplied average input and output token counts unless separate group-specific measurements are available.

This is an explicit estimate, not a claim that easy and complex requests have identical actual token distributions.

Downgrade and routing remain mutually exclusive.

---

# 8.1 Scenario Generator: Primary Plans

The Scenario Generator must evaluate:

### Plan A — Original

The current model handles 100% of requests.

### Plan B — Best Single-Model Replacement

One eligible alternative model handles 100% of requests.

The selected candidate is the one with the lowest valid total monthly cost after considering caching and batch.

### Plan C — Best Routing Configuration

The original model handles the complex-request share, and an eligible small model handles the easy-request share.

The selected routing candidate is the one with the lowest valid total monthly cost after considering caching and batch.

### Scenario comparison

The engine must calculate the best valid secondary configuration for each primary plan.

Then compare:

```text
C_original_best
C_downgrade_best
C_routing_best
```

A plan that is unavailable or invalid is excluded.

The final pre-Meterline configuration is:

```text
C_optimized = minimum cost among valid primary plans
```

The original plan is always retained as a valid fallback.

A downgrade and routing plan must never appear together.

---

# 8.3 Exact Caching, Batch and Combined Formulas

All calculations are performed independently for each model group.

For a single-model plan there is one model group.

For routing there are two groups:

- Original model handling complex requests.
- Small model handling easy requests.

Each group uses its own pricing and capability record.

Let:

- `R` = requests in the relevant model group.
- `Ti` = average input tokens per request.
- `To` = average output tokens per request.
- `r` = repeated-prefix percentage.
- `h` = assumed cache-hit rate for repeated-prefix tokens.
- `b` = batch-eligible request percentage.
- `Pi` = normal input price per million.
- `Po` = normal output price per million.

Define:

```text
T_repeat = Ti * r

T_nonrepeat = Ti - T_repeat

R_normal = R * (1 - b)

R_batch = R * b
```

All prices are per one million tokens.

## Scenario A — No Optimisation

```text
C_normal =

R * (Ti * Pi + To * Po) / 1,000,000
```

## Scenario B — Caching Only

Caching requires:

```text
supportsCaching === true
```

The minimum-token gate is:

```text
T_repeat >= cache.minCacheTokens
```

If the gate passes:

```text
C_cached =

R * (
    T_nonrepeat * Pi
    + T_repeat * h * cache.readPricePer1M
    + T_repeat * (1 - h) * cache.writePricePer1M
    + To * Po
) / 1,000,000
```

If the gate fails, caching does not apply.

Return the normal model cost and record the reason:

```text
CACHE_PREFIX_BELOW_MINIMUM
```

The result must include the actual repeated-prefix length and provider minimum.

## Scenario C — Batch Only

If batch is supported:

```text
C_batch =

R_normal * (
    Ti * Pi + To * Po
) / 1,000,000

+

R_batch * (
    Ti * batch.inputPricePer1M
    + To * batch.outputPricePer1M
) / 1,000,000
```

Only the batch-eligible request share receives batch pricing.

## Scenario D — Caching + Batch

The combined scenario is valid only when:

```text
supportsCaching === true

supportsBatch === true

canStackBatchAndCache === true
```

Verified combined pricing must also exist.

The two request cohorts are calculated separately.

### When the minimum-token cache gate passes

For non-batch traffic:

```text
C_normal_cached =

R_normal * (

    T_nonrepeat * Pi

    + T_repeat * h * cache.readPricePer1M

    + T_repeat * (1 - h) * cache.writePricePer1M

    + To * Po

) / 1,000,000
```

For batch traffic:

```text
C_batch_cached =

R_batch * (

    T_nonrepeat * batch.inputPricePer1M

    + T_repeat * h * batchCache.readPricePer1M

    + T_repeat * (1 - h) * batchCache.writePricePer1M

    + To * batch.outputPricePer1M

) / 1,000,000
```

Total combined cost:

```text
C_combined = C_normal_cached + C_batch_cached
```

### When the minimum-token cache gate fails

Caching does not apply to either cohort.

Batch processing still applies to eligible requests.

Calculate:

```text
C_normal =

R_normal * (
    Ti * Pi + To * Po
) / 1,000,000
```

And:

```text
C_batch =

R_batch * (
    Ti * batch.inputPricePer1M
    + To * batch.outputPricePer1M
) / 1,000,000
```

Therefore:

```text
C_combined_gate_failed = C_normal + C_batch
```

This is effectively batch-only for that model group.

Do not charge cache reads or writes when the minimum-token gate fails.

### Invalid combinations

If stacking is unsupported:

```text
canStackBatchAndCache === false
```

reject Scenario D.

Evaluate Scenario B and Scenario C independently and select the cheaper valid option.

If combined pricing is missing, reject Scenario D even if both individual features are supported.

Do not infer combined pricing from individual prices.

---

# 8.4 Scenario Evaluation Per Model Group

Caching and batch capabilities may differ between model groups, particularly in routing configurations.

Therefore, scenario evaluation must happen independently for each model group.

For each group, evaluate:

1. No optimisation.
2. Caching only.
3. Batch only.
4. Caching and batch together, when valid.

Select the cheapest valid local configuration.

For a routing plan:

```text
C_routing_best =

C_best(original model complex cohort)

+

C_best(small model easy cohort)
```

Each group is charged exactly once.

An unsupported optimisation for one model group does not invalidate a supported optimisation for the other group.

For example:

- The original model may support caching but not batch.
- The small routing model may support batch but not caching.
- Each group receives only the pricing benefits it actually supports.

For a single group, the selected local scenario must be one of the four valid options above.

Deterministic tie-breaking:

1. Prefer fewer optimisation changes.
2. Prefer the current provider when costs are equal.
3. Use stable alphabetical model IDs as the final tie-breaker.

---

# 8.5 Waterfall Attribution

The waterfall must reflect the actual selected configuration.

Fixed order:

1. Downgrade OR routing.
2. Prompt caching.
3. Batch processing.
4. Meterline committed capacity.

Define:

```text
C0 = original current-model cost without optimisations

C1 = selected primary plan cost without caching or batch

C2 = selected primary plan cost with caching only

C3 = final selected primary plan cost with its chosen caching/batch configuration
```

For routing, calculate these values by summing the corresponding costs of both model groups.

Savings attribution:

```text
Primary strategy savings = C0 - C1

Caching savings = C1 - C2

Batch savings = C2 - C3
```

If downgrade is selected:

```text
routingSavings = 0
```

If routing is selected:

```text
downgradeSavings = 0
```

If no primary model change is selected:

```text
downgradeSavings = 0
routingSavings = 0
```

### Negative primary savings

The primary strategy contribution is allowed to be negative.

This can happen when the selected model has a higher normal token price but produces a cheaper final configuration through caching or batch pricing.

Example:

```text
Original model base cost:       $1.00

Replacement model base cost:    $1.20

Replacement cached cost:        $0.336
```

The primary change initially increases cost by $0.20:

```text
Primary savings = -$0.20
```

Caching then saves:

```text
Caching savings = $0.864
```

Total pre-Meterline savings:

```text
-$0.20 + $0.864 = $0.664
```

The chart must show the negative primary contribution honestly rather than hiding it.

If the first optimisation increases cost but later optimisations reduce it enough to make the overall configuration cheaper, the waterfall explains why.

The contributions must reconcile:

```text
Primary strategy savings
+ Caching savings
+ Batch savings

= C0 - C3
```

Including Meterline:

```text
C0 - C_meterline

= Primary strategy savings
+ Caching savings
+ Batch savings
+ Meterline savings
```

All values must use full calculation precision before display rounding.

---

# 10. Portfolio-Level Results

The engine aggregates each workload line after its individual configuration has been optimised.

Define:

```text
portfolioCurrentCost =

sum of all workload current costs
```

```text
portfolioOptimizedCost =

sum of all selected pre-Meterline optimised costs
```

```text
portfolioMeterlineCost =

sum of all selected Meterline costs
```

Two different savings metrics must be maintained.

### Savings before Meterline

```text
portfolioPreMeterlineSavings =

portfolioCurrentCost - portfolioOptimizedCost
```

### Total potential savings including Meterline

```text
portfolioTotalSavingsWithMeterline =

portfolioCurrentCost - portfolioMeterlineCost
```

These metrics must not be confused.

The first measures the benefit of FriendlyToken's workload optimisations.

The second measures total potential savings after applying the assignment's assumed Meterline discount.

---

# 10.1 Portfolio Thresholds and Result Messaging

Thresholds are evaluated using aggregated portfolio values, never individual workload lines.

## Already-efficient threshold

Evaluate the $50 threshold using:

```text
portfolioPreMeterlineSavings
```

If:

```text
portfolioPreMeterlineSavings < 50
```

display:

```text
"Your current stack is already well-optimised."
```

Also offer:

```text
"Tell me when prices drop for my stack."
```

The Meterline discount must not make an already-efficient workload appear to have additional optimisation savings.

## Meterline call-to-action threshold

Evaluate the prominent Meterline CTA using:

```text
portfolioTotalSavingsWithMeterline
```

If:

```text
portfolioTotalSavingsWithMeterline > 1000
```

surface the Meterline committed-capacity CTA prominently.

Explain that the final discount is based on the assignment's assumed 20% rate and requires commercial confirmation in a real deployment.

## When both thresholds apply

Both messages may be displayed.

For example, a business may already have an efficient model configuration but still have sufficiently large overall API spending for a committed-capacity discount to be relevant.

In that case:

1. Show the honest already-optimised message.
2. Also show the Meterline committed-capacity CTA as a separate volume-discount opportunity.

Do not misrepresent the Meterline discount as savings produced by model optimisation.

The $50 and $1,000 boundaries are strict:

- Exactly $50 does not trigger the `<$50` message.
- Exactly $1,000 does not trigger the `>$1,000` CTA.

---

# 11. Updated Output Contract

The engine must expose the selected plan, per-model configuration and full waterfall.

```ts
interface ModelGroupOptimization {
  modelId: string;

  requestShare: number;
  monthlyRequests: number;

  monthlyCost: number;

  cachingEnabled: boolean;
  batchEnabled: boolean;

  selectedScenario:
    | "NONE"
    | "CACHING"
    | "BATCH"
    | "CACHING_BATCH";
}

interface WorkloadOptimizationResult {
  workloadId: string;

  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  meterlineMonthlyCost: number;

  monthlySavingsBeforeMeterline: number;
  meterlineAdditionalSavings: number;

  totalMonthlySavings: number;
  annualSavings: number;

  selectedPrimaryStrategy:
    | "NONE"
    | "DOWNGRADE"
    | "ROUTING";

  selectedModelIds: string[];

  modelGroups: ModelGroupOptimization[];

  waterfall: {
    downgradeSavings: number;
    routingSavings: number;
    cachingSavings: number;
    batchSavings: number;
    meterlineSavings: number;
  };

  alternatives: ModelAlternative[];

  assumptions: string[];
  skippedReasons: string[];
  rejectedScenarios: string[];
}
```

The portfolio-level output must contain:

```ts
interface PortfolioOptimizationResult {
  portfolioCurrentCost: number;
  portfolioOptimizedCost: number;
  portfolioMeterlineCost: number;

  portfolioPreMeterlineSavings: number;
  portfolioTotalSavingsWithMeterline: number;

  annualSavingsWithMeterline: number;

  workloadResults: WorkloadOptimizationResult[];
}
```

Do not calculate portfolio savings by summing independently rounded UI values. Aggregate full-precision calculation results and round only for display.

---

# 13. Updated Main Optimisation Algorithm

The implementation must follow this procedure.

```text
FUNCTION optimizeWorkload(workload):

    1. Validate workload.

    2. Load current model and verified pricing.

    3. Calculate original baseline cost without optimisations.

    4. Evaluate the current model's valid scenarios:
           - No optimisation
           - Caching only
           - Batch only
           - Caching + Batch, if valid

       Save its cheapest valid result as currentBest.

    5. Generate every eligible full-workload alternative:
           - Check taskTiers[taskType].
           - Check quality requirement.
           - Check context window.
           - Check maximum output tokens.
           - Check provider lock.
           - Check verified pricing.

    6. For EVERY eligible single-model alternative:

           Evaluate:
               - No optimisation
               - Caching only
               - Batch only
               - Caching + Batch, if valid

           Save its cheapest valid result.

    7. Compare every alternative against currentBest.

       A single-model downgrade candidate is valid only if:

           candidateBest < currentBest

       Select the cheapest valid downgrade candidate.

    8. Independently evaluate routing if:

           qualityRequirement != MUST_STAY_FRONTIER

       Generate routing candidates satisfying:

           providerTier == "small"

           routingEligibleTaskTypes includes taskType

           context limit passes

           maximum output limit passes

           pricing is verified

           provider lock passes

    9. For EVERY routing candidate:

           Split traffic into easy and complex cohorts.

           Evaluate no optimisation, caching, batch and
           valid combined scenarios for each model group.

           Sum the best group costs.

       Keep the cheapest routing plan that satisfies:

           routingBest < currentBest

   10. Compare all available primary plans:

           Original best
           Best downgrade
           Best routing

       Select the lowest valid monthly cost.

       Downgrade and routing must never be combined.

   11. Construct waterfall:

           C0 = original baseline
           C1 = selected primary plan without secondary levers
           C2 = selected primary plan with caching only
           C3 = selected final configuration

       Preserve negative primary savings where applicable.

   12. Apply Meterline:

           C_meterline = C3 * 0.80

   13. Calculate:

           Pre-Meterline savings
           Meterline additional savings
           Total monthly savings
           Annual savings

   14. Return structured result containing:

           Selected strategy
           Selected models
           Per-model optimisation settings
           Alternatives
           Waterfall
           Assumptions
           Rejection reasons

END FUNCTION
```

### Portfolio calculation

After every workload line has been processed:

```text
portfolioCurrentCost =
    sum(currentMonthlyCost)

portfolioOptimizedCost =
    sum(optimizedMonthlyCost)

portfolioMeterlineCost =
    sum(meterlineMonthlyCost)

portfolioPreMeterlineSavings =
    portfolioCurrentCost - portfolioOptimizedCost

portfolioTotalSavingsWithMeterline =
    portfolioCurrentCost - portfolioMeterlineCost
```

Evaluate portfolio messaging only after aggregation.

---

# 15. Updated Automated Testing Requirements

The minimum automated test count is now ten.

Tests must validate the numerical results and the selection logic, not merely confirm that functions execute.

## Test 1 — Baseline cost

Input:

```text
Requests: 200,000
Input tokens: 500
Output tokens: 50
Input price: $2 / 1M
Output price: $8 / 1M
```

Expected:

```text
$280/month
```

## Test 2 — Task-specific model eligibility

Verify that:

- A model with a suitable task tier is eligible.
- A model that fails the quality requirement is rejected.
- An undefined `taskTiers[taskType]` produces `TASK_TYPE_UNSUPPORTED`.
- Provider-tier metadata does not replace task-specific quality metadata.

## Test 3 — Context and maximum output limits

Verify that a model is rejected when either:

```text
inputTokens + outputTokens > contextWindow
```

or:

```text
outputTokens > maxOutputTokens
```

## Test 4 — Cheapest valid model scenario

Verify that model selection considers caching and batch rather than normal list price alone.

Use:

```text
Model A:
Input price = $1.00 / 1M
Caching unsupported

Model B:
Input price = $1.20 / 1M
Cache-read price = $0.12 / 1M
Cache-write cost ignored for this test

Input tokens = 1,000,000
Repeated/cached share = 80%
Cache hit rate = 100%
Output cost = ignored
```

Expected Model B cost:

```text
Normal tokens:

200,000 * $1.20 / 1,000,000 = $0.24

Cached tokens:

800,000 * $0.12 / 1,000,000 = $0.096

Total:

$0.336
```

Expected selection:

```text
Model B wins at approximately $0.34.
```

Even though Model B has a higher normal input price, its best valid configuration is cheaper.

The current model's own best caching/batch scenario must also be evaluated before deciding whether a downgrade exists.

## Test 5 — Downgrade and routing competition

Verify that:

- Both strategies are evaluated independently when eligible.
- They are never combined in the same plan.
- The cheaper complete plan wins.
- Routing is disabled under `MUST_STAY_FRONTIER`.
- A downgrade selecting a small model does not automatically combine with routing.

## Test 6 — Cache pricing and minimum-token gate

Verify:

- Normal repeated-prefix tokens.
- Cache-read pricing.
- Cache-write pricing.
- Provider-specific minimum-token requirements.
- Exactly $0 caching savings when the minimum-token gate fails.
- An explicit rejection reason.

## Test 7 — Batch and combined cache pricing

Verify:

- Only batch-eligible traffic receives batch prices.
- Combined pricing uses the standard rates for normal traffic.
- Combined pricing uses batch-plus-cache rates for batch traffic.
- A failed minimum-token gate disables caching for both cohorts but preserves batch savings.
- Unsupported stacking rejects the combined scenario.

## Test 8 — Double-counting and waterfall reconciliation

Construct a workload where downgrade or routing, caching and batch interact.

Verify:

- Every request cohort is charged exactly once.
- Combined pricing does not add independent savings estimates.
- Mutually exclusive primary strategies are not stacked.
- Unsupported scenarios are rejected.
- Negative primary savings are displayed correctly.
- Waterfall contributions reconcile with the actual final cost.

The expected identity is:

```text
C0 - C3 =

Primary strategy savings
+ Caching savings
+ Batch savings
```

## Test 9 — Valid LLM intake parsing

Verify that:

- Well-formed structured JSON passes Zod/schema validation.
- Valid model IDs are preserved.
- Extracted numerical values are preserved.
- Inferred-field flags are preserved.
- The validated result is available for user review before calculation.

## Test 10 — Invalid LLM intake rejection and fallback

Verify that:

- Malformed JSON is rejected.
- Unknown or hallucinated model IDs are rejected.
- Negative request counts are rejected.
- Negative token counts are rejected.
- Invalid percentages are rejected.
- LLM API failures and timeouts are handled.
- The application cleanly falls back to manual workload entry.
- The application does not crash or calculate costs from invalid data.

All ten tests must be listed in `TESTS.md` with their file names, purpose and execution commands.

---

# Final Version 1.2 Implementation Rules

The following principles are frozen:

1. All cost calculations are deterministic TypeScript.
2. Provider catalogue tiers and task-specific quality tiers are separate.
3. Full-workload alternatives are ranked by their cheapest valid caching/batch configuration.
4. Routing candidates are evaluated independently using easy-request eligibility.
5. Downgrade and routing are mutually exclusive.
6. Original, downgrade and routing plans compete on complete monthly cost.
7. Caching uses verified read/write prices and a hard minimum-token gate.
8. Batch uses only eligible request traffic.
9. Combined caching and batch use explicit provider-specific pricing.
10. Each routed model group is optimised independently.
11. Waterfall contributions may be negative but must reconcile exactly.
12. Meterline's 20% is applied after the selected optimisation.
13. Portfolio thresholds use aggregated values and distinct savings metrics.
14. The automated testing floor is ten tests.

**Final engineering principle: Select the cheapest valid workload configuration, not the cheapest-looking model. Every request cohort must be accounted for exactly once, every pricing assumption must be traceable, and every displayed saving must be reproducible from the underlying calculations.**