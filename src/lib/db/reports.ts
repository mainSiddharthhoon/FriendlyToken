import "server-only";

import { getSupabaseAdmin } from "@/lib/db/client";
import {
  getPricingByModelId,
  PRICING_CATALOG_METADATA,
} from "@/lib/pricing/model-prices";
import type { PricingRecord } from "@/types/pricing";
import type { PortfolioOptimizationResult } from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface PricingSnapshotPayload {
  catalogCheckedAt: string;
  currency: string;
  unit: string;
  meterlineDiscountFactor: number;
  modelsUsed: PricingRecord[];
}

export interface PersistedReportMetadata {
  id: string;
  engineVersion: string;
  pricingCatalogVersion: string;
  createdAt: string;
}

export interface StoredReportSnapshot {
  id: string;
  workloadSnapshot: WorkloadLineInput[];
  resultSnapshot: PortfolioOptimizationResult;
  pricingSnapshot: PricingSnapshotPayload;
  engineVersion: string;
  pricingCatalogVersion: string;
  createdAt: string;
}

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function buildPricingSnapshot(
  workloads: readonly WorkloadLineInput[],
  results: PortfolioOptimizationResult
): PricingSnapshotPayload {
  const seen = new Set<string>();
  const modelsUsed: PricingRecord[] = [];

  const addModel = (modelId: string, providerId: WorkloadLineInput["providerId"]) => {
    const key = `${providerId}:${modelId}`;
    if (seen.has(key)) return;
    const record = getPricingByModelId(modelId, providerId);
    if (record) {
      seen.add(key);
      modelsUsed.push(record);
    }
  };

  for (const w of workloads) {
    addModel(w.modelId, w.providerId);
  }
  for (const wr of results.workloadResults) {
    addModel(wr.currentModelId, wr.currentProviderId);
    for (const group of wr.modelGroups) {
      addModel(group.modelId, group.providerId);
    }
    for (const alt of wr.alternatives) {
      addModel(alt.modelId, alt.providerId);
    }
  }

  return {
    catalogCheckedAt: PRICING_CATALOG_METADATA.checkedAt,
    currency: PRICING_CATALOG_METADATA.currency,
    unit: PRICING_CATALOG_METADATA.unit,
    meterlineDiscountFactor: PRICING_CATALOG_METADATA.meterlineDiscountFactor,
    modelsUsed,
  };
}

export async function createReportSnapshot(
  workloads: readonly WorkloadLineInput[],
  results: PortfolioOptimizationResult
): Promise<PersistedReportMetadata> {
  const supabase = getSupabaseAdmin();
  const pricingSnapshot = buildPricingSnapshot(workloads, results);
  const sanitizedResults: PortfolioOptimizationResult = {
    ...results,
    isDemoFixture: false,
  };

  const { data, error } = await supabase
    .from("reports")
    .insert({
      workload_snapshot: workloads,
      result_snapshot: sanitizedResults,
      pricing_snapshot: pricingSnapshot,
      engine_version: sanitizedResults.engineVersion,
      pricing_catalog_version: sanitizedResults.pricingCatalogCheckedAt,
    })
    .select("id, engine_version, pricing_catalog_version, created_at")
    .single();

  if (error || !data) {
    throw new Error(
      `Failed to persist report snapshot: ${error?.message ?? "No row returned"}`
    );
  }

  return {
    id: String(data.id),
    engineVersion: String(data.engine_version),
    pricingCatalogVersion: String(data.pricing_catalog_version),
    createdAt: String(data.created_at),
  };
}

export async function getReportSnapshotById(
  reportId: string
): Promise<StoredReportSnapshot | null> {
  if (!isValidUuid(reportId)) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, workload_snapshot, result_snapshot, pricing_snapshot, engine_version, pricing_catalog_version, created_at"
    )
    .eq("id", reportId.trim())
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch report snapshot: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return {
    id: String(data.id),
    workloadSnapshot: data.workload_snapshot as WorkloadLineInput[],
    resultSnapshot: data.result_snapshot as PortfolioOptimizationResult,
    pricingSnapshot: data.pricing_snapshot as PricingSnapshotPayload,
    engineVersion: String(data.engine_version),
    pricingCatalogVersion: String(data.pricing_catalog_version),
    createdAt: String(data.created_at),
  };
}
