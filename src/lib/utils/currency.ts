const USD_FORMATTERS = new Map<number, Intl.NumberFormat>();

function getUsdFormatter(decimals: number): Intl.NumberFormat {
  let formatter = USD_FORMATTERS.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    USD_FORMATTERS.set(decimals, formatter);
  }
  return formatter;
}

export function formatUsd(amount: number, decimals = 0): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return getUsdFormatter(decimals).format(safeAmount);
}

export function formatUsdCompact(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safeAmount);
  const decimals = abs > 0 && abs < 100 ? 2 : 0;
  return formatUsd(safeAmount, decimals);
}

export function formatTokenRatePer1M(price: number): string {
  if (!Number.isFinite(price)) return "—";
  if (price === 0) return "$0.00";
  if (price < 0.1) return `$${price.toFixed(4).replace(/0+$/, "").replace(/\.$/, "")}`;
  return `$${price.toFixed(2)}`;
}
