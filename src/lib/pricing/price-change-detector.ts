import { createHash } from "node:crypto";
import { getModelById } from "@/lib/models/model-registry";
import {
  getPricingByModelId,
  MODEL_PRICES,
  PRICING_CATALOG_METADATA,
} from "@/lib/pricing/model-prices";
import type { PricingRecord } from "@/types/pricing";

export interface ModelPriceSnapshot {
  providerId: string;
  modelId: string;
  inputPricePer1M: number;
  outputPricePer1M: number;
  cacheReadPricePer1M: number | null;
  cacheWritePricePer1M: number | null;
  batchInputPricePer1M: number | null;
  batchOutputPricePer1M: number | null;
  batchCacheReadPricePer1M: number | null;
  batchCacheWritePricePer1M: number | null;
  checkedAt: string;
}

export type BaselinePricingMap = Record<string, ModelPriceSnapshot>;

export type PriceComponentKey =
  | "inputPricePer1M"
  | "outputPricePer1M"
  | "cacheReadPricePer1M"
  | "cacheWritePricePer1M"
  | "batchInputPricePer1M"
  | "batchOutputPricePer1M"
  | "batchCacheReadPricePer1M"
  | "batchCacheWritePricePer1M";

export interface PriceComponentDrop {
  component: PriceComponentKey;
  label: string;
  previousPricePer1M: number;
  newPricePer1M: number;
  dropPercent: number;
}

export interface ModelPriceDrop {
  modelId: string;
  displayName: string;
  providerId: string;
  officialPricingUrl: string;
  drops: PriceComponentDrop[];
  updatedSnapshot: ModelPriceSnapshot;
}

export interface DetectedPriceDropBatch {
  catalogVersion: string;
  changeKey: string;
  affectedModels: ModelPriceDrop[];
  nextBaseline: BaselinePricingMap;
}

const PRICE_EPSILON = 1e-9;

const COMPARED_COMPONENTS: ReadonlyArray<{
  key: PriceComponentKey;
  label: string;
}> = [
  { key: "inputPricePer1M", label: "Standard input" },
  { key: "outputPricePer1M", label: "Standard output" },
  { key: "cacheReadPricePer1M", label: "Cache read" },
  { key: "cacheWritePricePer1M", label: "Cache write" },
  { key: "batchInputPricePer1M", label: "Batch input" },
  { key: "batchOutputPricePer1M", label: "Batch output" },
  { key: "batchCacheReadPricePer1M", label: "Batch cache read" },
  { key: "batchCacheWritePricePer1M", label: "Batch cache write" },
];

export function toModelPriceSnapshot(record: PricingRecord): ModelPriceSnapshot {
  return {
    providerId: record.providerId,
    modelId: record.modelId,
    inputPricePer1M: record.inputPricePer1M,
    outputPricePer1M: record.outputPricePer1M,
    cacheReadPricePer1M: record.cache?.readPricePer1M ?? null,
    cacheWritePricePer1M: record.cache?.writePricePer1M ?? null,
    batchInputPricePer1M: record.batch?.inputPricePer1M ?? null,
    batchOutputPricePer1M: record.batch?.outputPricePer1M ?? null,
    batchCacheReadPricePer1M: record.batchCache?.readPricePer1M ?? null,
    batchCacheWritePricePer1M: record.batchCache?.writePricePer1M ?? null,
    checkedAt: record.checkedAt,
  };
}

export function buildBaselinePricingSnapshot(
  modelIds: readonly string[],
  catalog: readonly PricingRecord[] = MODEL_PRICES
): BaselinePricingMap {
  const byId = new Map(catalog.map((record) => [record.modelId, record]));
  const baseline: BaselinePricingMap = {};

  for (const modelId of modelIds) {
    const cleanId = modelId.trim();
    if (!cleanId) continue;
    const record = byId.get(cleanId) ?? getPricingByModelId(cleanId);
    if (record) {
      baseline[cleanId] = toModelPriceSnapshot(record);
    }
  }

  return baseline;
}

export function mergeBaselinePricingSnapshots(
  existing: BaselinePricingMap,
  trackedModelIds: readonly string[],
  catalog: readonly PricingRecord[] = MODEL_PRICES
): BaselinePricingMap {
  const merged: BaselinePricingMap = { ...existing };
  const fresh = buildBaselinePricingSnapshot(trackedModelIds, catalog);

  // Preserve original baseline prices for already-tracked models so pending
  // drops are not overwritten before a notification is delivered.
  for (const [modelId, snapshot] of Object.entries(fresh)) {
    if (!isValidPriceSnapshot(merged[modelId])) {
      merged[modelId] = snapshot;
    }
  }

  return merged;
}

function isValidPriceSnapshot(raw: unknown): raw is ModelPriceSnapshot {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return false;
  const record = raw as Record<string, unknown>;
  return (
    typeof record.modelId === "string" &&
    typeof record.providerId === "string" &&
    typeof record.inputPricePer1M === "number" &&
    Number.isFinite(record.inputPricePer1M) &&
    typeof record.outputPricePer1M === "number" &&
    Number.isFinite(record.outputPricePer1M)
  );
}

export function normalizeBaselinePricingMap(raw: unknown): BaselinePricingMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: BaselinePricingMap = {};

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (isValidPriceSnapshot(value)) {
      result[key] = value;
    }
  }

  return result;
}

export function detectPriceDropsForSignup(params: {
  trackedModelIds: readonly string[];
  baselinePricing: BaselinePricingMap;
  catalog?: readonly PricingRecord[];
  catalogVersion?: string;
}): DetectedPriceDropBatch | null {
  const catalog = params.catalog ?? MODEL_PRICES;
  const catalogVersion =
    params.catalogVersion ?? PRICING_CATALOG_METADATA.checkedAt;
  const currentById = new Map(catalog.map((record) => [record.modelId, record]));

  const affectedModels: ModelPriceDrop[] = [];
  const nextBaseline: BaselinePricingMap = { ...params.baselinePricing };
  const uniqueIds = Array.from(
    new Set(params.trackedModelIds.map((id) => id.trim()).filter(Boolean))
  ).sort();

  for (const modelId of uniqueIds) {
    const baseline = params.baselinePricing[modelId];
    const currentRecord = currentById.get(modelId);
    if (!baseline || !currentRecord) {
      continue;
    }

    const currentSnapshot = toModelPriceSnapshot(currentRecord);
    const drops: PriceComponentDrop[] = [];

    for (const { key, label } of COMPARED_COMPONENTS) {
      const prevValue = baseline[key];
      const nextValue = currentSnapshot[key];

      if (
        typeof prevValue !== "number" ||
        !Number.isFinite(prevValue) ||
        prevValue <= 0 ||
        typeof nextValue !== "number" ||
        !Number.isFinite(nextValue) ||
        nextValue < 0
      ) {
        continue;
      }

      if (prevValue - nextValue > PRICE_EPSILON) {
        const dropPercent = Math.round(((prevValue - nextValue) / prevValue) * 1000) / 10;
        drops.push({
          component: key,
          label,
          previousPricePer1M: prevValue,
          newPricePer1M: nextValue,
          dropPercent,
        });
      }
    }

    if (drops.length > 0) {
      const registryEntry = getModelById(modelId);
      affectedModels.push({
        modelId,
        displayName: registryEntry?.displayName ?? modelId,
        providerId: currentRecord.providerId,
        officialPricingUrl: currentRecord.officialPricingUrl,
        drops,
        updatedSnapshot: currentSnapshot,
      });
      nextBaseline[modelId] = currentSnapshot;
    }
  }

  if (affectedModels.length === 0) {
    return null;
  }

  const signaturePayload = {
    catalogVersion,
    drops: affectedModels.map((model) => ({
      modelId: model.modelId,
      components: model.drops.map((d) => ({
        c: d.component,
        from: d.previousPricePer1M,
        to: d.newPricePer1M,
      })),
    })),
  };

  const hash = createHash("sha256")
    .update(JSON.stringify(signaturePayload))
    .digest("hex")
    .slice(0, 32);

  return {
    catalogVersion,
    changeKey: `drop:${catalogVersion}:${hash}`,
    affectedModels,
    nextBaseline,
  };
}
