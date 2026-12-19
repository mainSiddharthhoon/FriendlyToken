import type { ModelPriceDrop } from "@/lib/pricing/price-change-detector";

export interface PriceDropEmailTemplateInput {
  catalogVersion: string;
  affectedModels: readonly ModelPriceDrop[];
  unsubscribeUrl: string | null;
}

export interface RenderedPriceDropEmail {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatPricePer1M(value: number): string {
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(3).replace(/0$/, "")}`;
  return `$${value.toFixed(4).replace(/0+$/, "")}`;
}

export function renderPriceDropAlertEmail({
  catalogVersion,
  affectedModels,
  unsubscribeUrl,
}: PriceDropEmailTemplateInput): RenderedPriceDropEmail {
  const modelCount = affectedModels.length;
  const subject =
    modelCount === 1
      ? `Price drop detected: ${affectedModels[0].displayName} (FriendlyToken)`
      : `Price drops detected for ${modelCount} models you follow (FriendlyToken)`;

  const sectionsHtml = affectedModels
    .map((model) => {
      const safeName = escapeHtml(model.displayName);
      const safeId = escapeHtml(model.modelId);
      const safeUrl = escapeHtml(model.officialPricingUrl);
      const rows = model.drops
        .map(
          (drop) => `
          <tr>
            <td style="padding:8px 0;border-bottom:1px solid #EAE2D7;font-size:13.5px;color:#1C1216;">
              ${escapeHtml(drop.label)}
            </td>
            <td style="padding:8px 0;border-bottom:1px solid #EAE2D7;font-size:13.5px;color:#706067;text-align:right;text-decoration:line-through;">
              ${formatPricePer1M(drop.previousPricePer1M)}
            </td>
            <td style="padding:8px 0 8px 12px;border-bottom:1px solid #EAE2D7;font-size:13.5px;font-weight:600;color:#156E6C;text-align:right;">
              ${formatPricePer1M(drop.newPricePer1M)} (-${drop.dropPercent}%)
            </td>
          </tr>`
        )
        .join("");

      return `
        <div style="margin-top:20px;padding:16px 18px;background-color:#FAF7F2;border:1px solid #E8DFD3;border-radius:12px;">
          <div style="font-size:15px;font-weight:600;color:#2A0818;">${safeName}</div>
          <div style="font-size:12px;color:#706067;font-family:monospace;margin-top:2px;">${safeId}</div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:10px;">
            ${rows}
          </table>
          <div style="margin-top:10px;font-size:12px;">
            <a href="${safeUrl}" style="color:#B5174D;text-decoration:none;">Verify official provider pricing →</a>
          </div>
        </div>`;
    })
    .join("");

  const safeCatalogDate = escapeHtml(catalogVersion);
  const unsubscribeHtml = unsubscribeUrl
    ? ` <a href="${escapeHtml(unsubscribeUrl)}" style="color:#B5174D;">Unsubscribe from price alerts</a>.`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1C1216;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F2;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E5DDD1;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#260614;padding:24px 28px;">
              <div style="font-size:20px;font-weight:600;color:#FAF7F2;">FriendlyToken</div>
              <div style="margin-top:6px;font-size:13px;color:#D7C7CE;">Verified pricing catalogue update</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0;font-size:15px;line-height:1.6;color:#1C1216;">
                One or more models in your tracked stack dropped in price in FriendlyToken&rsquo;s verified pricing catalogue (checked ${safeCatalogDate}). All rates below are USD per 1M tokens.
              </p>
              ${sectionsHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF7F2;padding:16px 28px;border-top:1px solid #EAE2D7;font-size:12px;line-height:1.5;color:#706067;">
              You received this alert because you subscribed to price-drop updates for these models on FriendlyToken. Alerts are derived from FriendlyToken&rsquo;s verified pricing catalogue updates.${unsubscribeHtml}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const modelBlocksText = affectedModels
    .map((model) => {
      const lines = model.drops.map(
        (drop) =>
          `  - ${drop.label}: ${formatPricePer1M(drop.previousPricePer1M)} -> ${formatPricePer1M(drop.newPricePer1M)} per 1M tokens (-${drop.dropPercent}%)`
      );
      return [
        `${model.displayName} (${model.modelId})`,
        ...lines,
        `  Source: ${model.officialPricingUrl}`,
      ].join("\n");
    })
    .join("\n\n");

  const text = [
    "FriendlyToken — Price Drop Detected",
    "",
    `Verified pricing catalogue checked: ${catalogVersion}`,
    "All rates are USD per 1M tokens.",
    "",
    modelBlocksText,
    ...(unsubscribeUrl ? ["", `Unsubscribe: ${unsubscribeUrl}`] : []),
  ].join("\n");

  return { subject, html, text };
}
