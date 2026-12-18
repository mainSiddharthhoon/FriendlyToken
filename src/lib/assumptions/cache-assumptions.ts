/**
 * Documented COE v1.2 prompt caching assumptions.
 * Used when repeated input prefixes pass provider minimum-token gates.
 */
export const DEFAULT_CACHE_HIT_RATE: number = 0.85;

export function getCacheHitAssumptionText(
  hitRate: number = DEFAULT_CACHE_HIT_RATE
): string {
  const pct = Math.round(hitRate * 100);
  return `Assumed ${pct}% cache hit rate on repeated prefix tokens meeting the provider minimum token gate.`;
}
