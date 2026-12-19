import "server-only";

import { getSupabaseAdmin } from "@/lib/db/client";
import {
  getPricingByModelId,
  PRICING_CATALOG_METADATA,
} from "@/lib/pricing/model-prices";
import { formatCatalogDatePlain } from "@/lib/reports/plain-english";
import { sanitizeForPublicReport } from "@/lib/reports/public-report";
import { isValidUuid } from "@/lib/utils/formatting";
import type { PricingRecord } from "@/types/pricing";
import type {
  PortfolioOptimizationResult,
  PublicReportData,
} from "@/types/results";
import type { WorkloadLineInput } from "@/types/workload";

export { isValidUuid };

export interface PricingSnapshotPayload {
  catalogCheckedAt: string;
  currency: string;
  unit: string;
  meterlineDiscountFactor: number;
  modelsUsed: PricingRecord[];
}

export interface PersistedReportMetadata {
  id: string;
  publicId: string;
  engineVersion: string;
  pricingCatalogVersion: string;
  createdAt: string;
}

export interface StoredReportSnapshot {
  id: string;
  publicId: string;
  workloadSnapshot: WorkloadLineInput[];
  resultSnapshot: PortfolioOptimizationResult;
  pricingSnapshot: PricingSnapshotPayload;
  engineVersion: string;
  pricingCatalogVersion: string;
  createdAt: string;
}

export interface ReportSummaryForLead {
  id: string;
  publicId: string;
  resultSnapshot: PortfolioOptimizationResult;
  createdAt: string;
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
    .select(
      "id, public_id, engine_version, pricing_catalog_version, created_at"
    )
    .single();

  if (error || !data) {
    throw new Error(
      `Failed to persist report snapshot: ${error?.message ?? "No row returned"}`
    );
  }

  return {
    id: String(data.id),
    publicId: data.public_id ? String(data.public_id) : String(data.id),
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
      "id, public_id, workload_snapshot, result_snapshot, pricing_snapshot, engine_version, pricing_catalog_version, created_at"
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
    publicId: data.public_id ? String(data.public_id) : String(data.id),
    workloadSnapshot: data.workload_snapshot as WorkloadLineInput[],
    resultSnapshot: data.result_snapshot as PortfolioOptimizationResult,
    pricingSnapshot: data.pricing_snapshot as PricingSnapshotPayload,
    engineVersion: String(data.engine_version),
    pricingCatalogVersion: String(data.pricing_catalog_version),
    createdAt: String(data.created_at),
  };
}

export async function getReportForLeadLookup(params: {
  reportId?: string;
  publicId?: string;
}): Promise<ReportSummaryForLead | null> {
  const reportId = params.reportId?.trim() ?? "";
  const publicId = params.publicId?.trim() ?? "";

  if (reportId && !isValidUuid(reportId)) {
    return null;
  }
  if (publicId && !isValidUuid(publicId)) {
    return null;
  }
  if (!reportId && !publicId) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("reports")
    .select("id, public_id, result_snapshot, created_at");

  if (reportId && publicId) {
    query = query.eq("id", reportId).eq("public_id", publicId);
  } else if (reportId) {
    query = query.eq("id", reportId);
  } else {
    query = query.eq("public_id", publicId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) {
    throw new Error(`Failed to resolve saved report: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  return {
    id: String(data.id),
    publicId: String(data.public_id),
    resultSnapshot: data.result_snapshot as PortfolioOptimizationResult,
    createdAt: String(data.created_at),
  };
}

function buildPublicReportTitle(workloadCount: number): string {
  if (workloadCount <= 1) {
    return "LLM Cost Optimisation Report";
  }
  return `LLM Cost Optimisation Report (${workloadCount} Workloads)`;
}

export async function getPublicReportByPublicId(
  publicId: string
): Promise<PublicReportData | null> {
  if (!isValidUuid(publicId)) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("reports")
    .select(
      "public_id, workload_snapshot, result_snapshot, engine_version, pricing_catalog_version, created_at"
    )
    .eq("public_id", publicId.trim())
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load public report: ${error.message}`);
  }

  if (!data) {
    return null;
  }

  const workloads = Array.isArray(data.workload_snapshot)
    ? (data.workload_snapshot as WorkloadLineInput[])
    : [];
  const rawResults = data.result_snapshot as PortfolioOptimizationResult;
  const resultSnapshot: PortfolioOptimizationResult = {
    ...rawResults,
    isDemoFixture: false,
  };
  const createdDate = formatCatalogDatePlain(String(data.created_at));
  const pricingDate = formatCatalogDatePlain(
    String(data.pricing_catalog_version)
  );

  return sanitizeForPublicReport({
    publicId: String(data.public_id),
    createdAt: String(data.created_at),
    isDemoFixture: false,
    title: buildPublicReportTitle(workloads.length),
    summaryNote: `Saved ${createdDate} using published rates checked ${pricingDate}. Email addresses and company details are never included on public reports.`,
    workloads,
    results: resultSnapshot,
  });
}
