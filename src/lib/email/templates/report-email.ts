import { humanizeConfigurationText } from "@/lib/reports/plain-english";
import { formatUsdCompact } from "@/lib/utils/currency";
import type { PortfolioOptimizationResult } from "@/types/results";

export interface ReportEmailTemplateInput {
  reportUrl: string;
  results: PortfolioOptimizationResult;
}

export interface RenderedReportEmail {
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

export function renderSavedReportEmail({
  reportUrl,
  results,
}: ReportEmailTemplateInput): RenderedReportEmail {
  const currentMonthly = formatUsdCompact(results.portfolioCurrentCost);
  const optimizedMonthly = formatUsdCompact(results.portfolioOptimizedCost);
  const preMeterlineSavings = formatUsdCompact(
    results.portfolioPreMeterlineSavings
  );
  const annualSavings = formatUsdCompact(
    results.portfolioPreMeterlineSavings * 12
  );
  const meterlineAdditional = formatUsdCompact(
    results.portfolioWaterfall.meterlineSavings
  );
  const hasSavings = results.portfolioPreMeterlineSavings > 0;

  const subject = hasSavings
    ? `Your FriendlyToken cost optimisation report (${preMeterlineSavings}/mo potential savings)`
    : "Your FriendlyToken cost optimisation report";

  const topWorkloads = results.workloadResults.slice(0, 6);
  const safeUrl = escapeHtml(reportUrl);

  const workloadRowsHtml = topWorkloads
    .map((wl) => {
      const safeLabel = escapeHtml(wl.label);
      const safeModel = escapeHtml(wl.currentModelDisplayName);
      const safeSummary = escapeHtml(
        humanizeConfigurationText(wl.recommendedSummary)
      );
      const delta = formatUsdCompact(wl.monthlySavingsBeforeMeterline);
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #EAE2D7;font-size:14px;line-height:1.45;color:#1C1216;">
            <div style="font-weight:600;color:#2A0818;">${safeLabel}</div>
            <div style="font-size:13px;color:#53434A;margin-top:2px;">Current: ${safeModel}</div>
          </td>
          <td style="padding:12px 0 12px 16px;border-bottom:1px solid #EAE2D7;font-size:14px;line-height:1.45;color:#1C1216;text-align:right;vertical-align:top;">
            <div style="font-weight:600;color:#156E6C;">-${delta}/mo</div>
            <div style="font-size:13px;color:#53434A;margin-top:2px;">${safeSummary}</div>
          </td>
        </tr>`;
    })
    .join("");

  const meterlineNoteHtml =
    results.portfolioWaterfall.meterlineSavings > 0
      ? `<p style="margin:14px 0 0;font-size:13px;line-height:1.5;color:#53434A;">Additional estimated savings with Meterline (20% committed-capacity assumption): <strong style="color:#2A0818;">+${meterlineAdditional}/mo</strong></p>`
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
              <div style="font-size:20px;font-weight:600;letter-spacing:-0.01em;color:#FAF7F2;">FriendlyToken</div>
              <div style="margin-top:6px;font-size:13px;color:#D7C7CE;">Saved LLM cost optimisation report</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0;font-size:15px;line-height:1.6;color:#1C1216;">
                Here is your saved FriendlyToken cost optimisation report. Use the link below anytime to revisit the full breakdown and recommendations.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:20px;background-color:#FAF7F2;border:1px solid #E8DFD3;border-radius:12px;">
                <tr>
                  <td style="padding:16px 18px;width:50%;border-bottom:1px solid #E8DFD3;">
                    <div style="font-size:12px;color:#706067;">Current monthly spend</div>
                    <div style="margin-top:4px;font-size:20px;font-weight:600;color:#2A0818;">${currentMonthly}</div>
                  </td>
                  <td style="padding:16px 18px;width:50%;border-bottom:1px solid #E8DFD3;">
                    <div style="font-size:12px;color:#706067;">Optimised monthly spend</div>
                    <div style="margin-top:4px;font-size:20px;font-weight:600;color:#156E6C;">${optimizedMonthly}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px 18px;width:50%;">
                    <div style="font-size:12px;color:#706067;">Estimated monthly savings</div>
                    <div style="margin-top:4px;font-size:20px;font-weight:600;color:#156E6C;">${preMeterlineSavings}/mo</div>
                  </td>
                  <td style="padding:16px 18px;width:50%;">
                    <div style="font-size:12px;color:#706067;">Estimated annual savings</div>
                    <div style="margin-top:4px;font-size:20px;font-weight:600;color:#2A0818;">${annualSavings}/yr</div>
                  </td>
                </tr>
              </table>

              ${meterlineNoteHtml}

              ${
                topWorkloads.length > 0
                  ? `<div style="margin-top:24px;">
                <div style="font-size:14px;font-weight:600;color:#2A0818;margin-bottom:6px;">Workload breakdown</div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  ${workloadRowsHtml}
                </table>
              </div>`
                  : ""
              }

              <div style="margin-top:26px;text-align:center;">
                <a href="${safeUrl}" style="display:inline-block;background-color:#B5174D;color:#FAF7F2;text-decoration:none;font-size:14px;font-weight:600;padding:12px 24px;border-radius:999px;">
                  View saved report
                </a>
              </div>

              <p style="margin:20px 0 0;font-size:12.5px;line-height:1.5;color:#706067;word-break:break-all;">
                Direct link: <a href="${safeUrl}" style="color:#B5174D;">${safeUrl}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FAF7F2;padding:16px 28px;border-top:1px solid #EAE2D7;font-size:12px;line-height:1.5;color:#706067;">
              You received this transactional email because you asked FriendlyToken to send your saved report link. Public report pages omit email addresses and company details.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const workloadLinesText = topWorkloads
    .map(
      (wl) =>
        `- ${wl.label} (${wl.currentModelDisplayName}): ${humanizeConfigurationText(
          wl.recommendedSummary
        )} (-${formatUsdCompact(wl.monthlySavingsBeforeMeterline)}/mo)`
    )
    .join("\n");

  const text = [
    "FriendlyToken — Your Saved LLM Cost Optimisation Report",
    "",
    "Here is the link to your saved FriendlyToken optimisation report:",
    reportUrl,
    "",
    `Current monthly spend: ${currentMonthly}`,
    `Optimised monthly spend: ${optimizedMonthly}`,
    `Estimated monthly savings: ${preMeterlineSavings}/mo`,
    `Estimated annual savings: ${annualSavings}/yr`,
    ...(results.portfolioWaterfall.meterlineSavings > 0
      ? [
          `Additional estimated savings with Meterline (20% assumption): +${meterlineAdditional}/mo`,
        ]
      : []),
    ...(workloadLinesText ? ["", "Workload breakdown:", workloadLinesText] : []),
    "",
    "Public report links exclude email addresses and company details.",
  ].join("\n");

  return { subject, html, text };
}
