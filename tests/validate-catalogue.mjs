import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const requireFromTest = createRequire(import.meta.url);

function loadTsModule(relativePath) {
  const fullPath = path.join(repoRoot, relativePath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  const localRequire = (specifier) => {
    if (specifier.startsWith(".")) {
      const resolvedBase = path.resolve(path.dirname(fullPath), specifier);
      const tsCandidate = resolvedBase.endsWith(".ts")
        ? resolvedBase
        : `${resolvedBase}.ts`;
      if (fs.existsSync(tsCandidate)) {
        return loadTsModule(path.relative(repoRoot, tsCandidate));
      }
    }
    return requireFromTest(specifier);
  };

  const fn = new Function(
    "exports",
    "require",
    "module",
    "__filename",
    "__dirname",
    outputText
  );
  fn(mod.exports, localRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

function assertFiniteNonNegative(value, label) {
  assert.equal(typeof value, "number", `${label} must be a number`);
  assert.ok(Number.isFinite(value), `${label} must be finite`);
  assert.ok(value >= 0, `${label} must be non-negative`);
}

function main() {
  const {
    MODEL_REGISTRY,
    PROVIDER_CATALOGUE_GAPS,
    PROVIDER_IDS,
    RESEARCH_AS_OF_DATE,
  } = loadTsModule("src/lib/models/model-registry.ts");
  const {
    TASK_TIER_EVIDENCE_SUMMARIES,
    getModelTaskTier,
    isRoutingEligibleForTask,
  } = loadTsModule("src/lib/models/model-tiers.ts");
  const { MODEL_PRICES, PRICING_CATALOG_METADATA } = loadTsModule(
    "src/lib/pricing/model-prices.ts"
  );
  const { CONDITIONAL_PRICING_RULES } = loadTsModule(
    "src/lib/pricing/conditional-pricing-rules.ts"
  );
  const {
    METERLINE_ASSUMPTION,
    PROVIDER_PRICING_RULES,
    PRICING_SOURCE_DISCREPANCIES,
  } = loadTsModule("src/lib/pricing/pricing-rules.ts");

  // 1 & 2. Parse raw JSON copies in docs/research/
  const rawModels = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, "docs/research/model-catalogue.json"),
      "utf8"
    )
  );
  const rawPricing = JSON.parse(
    fs.readFileSync(
      path.join(repoRoot, "docs/research/pricing-catalogue.json"),
      "utf8"
    )
  );

  // 3 & 4. Exact counts and lossless equality with imported TS modules
  assert.equal(rawModels.length, 27, "JSON model count must be 27");
  assert.equal(MODEL_REGISTRY.length, 27, "MODEL_REGISTRY count must be 27");
  assert.deepEqual(
    MODEL_REGISTRY,
    rawModels,
    "MODEL_REGISTRY must match docs/research/model-catalogue.json"
  );

  assert.equal(
    rawPricing.pricingRecords.length,
    27,
    "JSON pricingRecords count must be 27"
  );
  assert.equal(MODEL_PRICES.length, 27, "MODEL_PRICES count must be 27");
  assert.deepEqual(
    MODEL_PRICES,
    rawPricing.pricingRecords,
    "MODEL_PRICES must match docs/research/pricing-catalogue.json"
  );

  // 5. Exactly 7 provider IDs
  const modelProviders = new Set(MODEL_REGISTRY.map((m) => m.providerId));
  const pricingProviders = new Set(MODEL_PRICES.map((p) => p.providerId));
  assert.equal(PROVIDER_IDS.length, 7, "PROVIDER_IDS must contain 7 providers");
  assert.equal(modelProviders.size, 7, "Models must span 7 providers");
  assert.equal(pricingProviders.size, 7, "Pricing must span 7 providers");
  assert.deepEqual(
    [...modelProviders].sort(),
    [...PROVIDER_IDS].sort(),
    "Model providers must match PROVIDER_IDS"
  );
  assert.equal(Object.keys(PROVIDER_PRICING_RULES).length, 7);

  // 6 & 7. Unique (providerId, id/modelId) keys
  const modelKeys = new Set();
  for (const model of MODEL_REGISTRY) {
    const key = `${model.providerId}:${model.id}`;
    assert.ok(!modelKeys.has(key), `Duplicate model key: ${key}`);
    modelKeys.add(key);
  }

  const pricingKeys = new Set();
  for (const price of MODEL_PRICES) {
    const key = `${price.providerId}:${price.modelId}`;
    assert.ok(!pricingKeys.has(key), `Duplicate pricing key: ${key}`);
    pricingKeys.add(key);
  }

  // 8 & 9. 1-to-1 referential integrity
  for (const key of pricingKeys) {
    assert.ok(
      modelKeys.has(key),
      `Pricing record ${key} has no matching model`
    );
  }
  for (const key of modelKeys) {
    assert.ok(
      pricingKeys.has(key),
      `Model ${key} has no matching pricing record`
    );
  }

  // 10. Finite non-negative prices; null preserved where unpublished
  for (const price of MODEL_PRICES) {
    const key = `${price.providerId}:${price.modelId}`;
    assertFiniteNonNegative(price.inputPricePer1M, `${key}.inputPricePer1M`);
    assertFiniteNonNegative(price.outputPricePer1M, `${key}.outputPricePer1M`);

    if (price.cacheStoragePricePer1MPerHour !== null) {
      assertFiniteNonNegative(
        price.cacheStoragePricePer1MPerHour,
        `${key}.cacheStoragePricePer1MPerHour`
      );
    }

    if (price.supportsCaching) {
      assert.ok(price.cache !== null, `${key} supportsCaching requires cache`);
      assertFiniteNonNegative(
        price.cache.readPricePer1M,
        `${key}.cache.readPricePer1M`
      );
      assertFiniteNonNegative(
        price.cache.writePricePer1M,
        `${key}.cache.writePricePer1M`
      );
      if (price.cache.minCacheTokens !== null) {
        assert.ok(
          price.cache.minCacheTokens > 0,
          `${key}.cache.minCacheTokens must be > 0 when present`
        );
      }
      if (price.cache.ttlSeconds !== null) {
        assert.ok(
          price.cache.ttlSeconds > 0,
          `${key}.cache.ttlSeconds must be > 0 when present`
        );
      }
    } else {
      assert.equal(
        price.cache,
        null,
        `${key} with supportsCaching=false must have cache=null`
      );
    }

    if (price.supportsBatch) {
      assert.ok(price.batch !== null, `${key} supportsBatch requires batch`);
      assertFiniteNonNegative(
        price.batch.inputPricePer1M,
        `${key}.batch.inputPricePer1M`
      );
      assertFiniteNonNegative(
        price.batch.outputPricePer1M,
        `${key}.batch.outputPricePer1M`
      );
    } else {
      assert.equal(
        price.batch,
        null,
        `${key} with supportsBatch=false must have batch=null`
      );
    }

    // 13 & 14. Stacking consistency
    assert.equal(
      price.canStackBatchAndCache,
      price.batchCacheStackingStatus === "VERIFIED",
      `${key}.canStackBatchAndCache must match VERIFIED status`
    );
    if (price.batchCacheStackingStatus === "VERIFIED") {
      assert.ok(
        price.batchCache !== null,
        `${key} VERIFIED stacking requires batchCache`
      );
      assertFiniteNonNegative(
        price.batchCache.readPricePer1M,
        `${key}.batchCache.readPricePer1M`
      );
      assertFiniteNonNegative(
        price.batchCache.writePricePer1M,
        `${key}.batchCache.writePricePer1M`
      );
    } else {
      assert.equal(
        price.batchCache,
        null,
        `${key} non-VERIFIED stacking must keep batchCache=null`
      );
    }
  }

  // 11 & 12. Null maxOutputTokens and undefined taskTiers preserved
  const nullMaxOutputModels = MODEL_REGISTRY.filter(
    (m) => m.maxOutputTokens === null
  );
  assert.equal(
    nullMaxOutputModels.length,
    9,
    "Exactly 9 models must preserve maxOutputTokens=null"
  );
  for (const model of MODEL_REGISTRY) {
    assert.ok(
      model.maxOutputTokens === null || model.maxOutputTokens > 0,
      `${model.id} maxOutputTokens must be null or > 0`
    );
    for (const value of Object.values(model.taskTiers)) {
      assert.ok(
        value === "frontier" || value === "mid" || value === "small",
        `${model.id} has invalid taskTier`
      );
    }
  }
  assert.equal(Object.keys(TASK_TIER_EVIDENCE_SUMMARIES).length, 6);
  const ministral3b = MODEL_REGISTRY.find((m) => m.id === "ministral-3b-2512");
  assert.equal(getModelTaskTier(ministral3b, "agentic"), undefined);
  assert.equal(
    isRoutingEligibleForTask(ministral3b, "classification_extraction"),
    true
  );

  // 15. Conditional pricing rules count is 20
  assert.equal(
    rawPricing.conditionalPricingRules.length,
    20,
    "JSON conditionalPricingRules count must be 20"
  );
  assert.equal(
    CONDITIONAL_PRICING_RULES.length,
    20,
    "CONDITIONAL_PRICING_RULES count must be 20"
  );
  assert.deepEqual(
    CONDITIONAL_PRICING_RULES,
    rawPricing.conditionalPricingRules,
    "CONDITIONAL_PRICING_RULES must match JSON"
  );

  // 16. Research as-of date 2026-12-17 preserved
  assert.equal(RESEARCH_AS_OF_DATE, "2026-12-17");
  assert.equal(PRICING_CATALOG_METADATA.checkedAt, "2026-12-17");
  assert.equal(PRICING_CATALOG_METADATA.meterlineDiscountFactor, 0.8);
  assert.equal(METERLINE_ASSUMPTION.discountFactor, 0.8);

  for (const model of MODEL_REGISTRY) {
    assert.equal(model.checkedAt, "2026-12-17", `${model.id} checkedAt mismatch`);
  }
  for (const price of MODEL_PRICES) {
    assert.equal(
      price.checkedAt,
      "2026-12-17",
      `${price.modelId} checkedAt mismatch`
    );
  }
  for (const rule of CONDITIONAL_PRICING_RULES) {
    assert.equal(
      rule.verifiedActiveAt,
      "2026-12-17",
      `${rule.ruleId} verifiedActiveAt mismatch`
    );
  }

  // 17. Google providerId consistency & zai-glm-5-4 creator/provider split
  assert.ok(!modelProviders.has("google_gemini"));
  assert.ok(modelProviders.has("google"));
  const zaiGlm = MODEL_REGISTRY.find((m) => m.id === "zai-glm-5-4");
  assert.ok(zaiGlm, "zai-glm-5-4 must exist");
  assert.equal(zaiGlm.providerId, "mistral");
  assert.equal(zaiGlm.modelCreator, "Z.ai");

  // 18. DeepSeek and Groq catalogue gaps & discrepancies visible in data & docs
  const gapProviders = new Set(PROVIDER_CATALOGUE_GAPS.map((g) => g.providerId));
  assert.ok(gapProviders.has("deepseek"));
  assert.ok(gapProviders.has("groq"));
  assert.ok(PRICING_SOURCE_DISCREPANCIES.length >= 6);

  const pricingDocs = fs.readFileSync(
    path.join(repoRoot, "PRICING_SOURCES.md"),
    "utf8"
  );
  const tiersDocs = fs.readFileSync(
    path.join(repoRoot, "MODEL_TIERS.md"),
    "utf8"
  );
  assert.ok(pricingDocs.includes("DeepSeek") && pricingDocs.includes("Groq"));
  assert.ok(tiersDocs.includes("DeepSeek") && tiersDocs.includes("Groq"));

  console.log(
    "PASS: All 18 research catalogue validation checks passed (27 models, 27 pricing records, 7 providers, 20 conditional rules)."
  );
}

main();
