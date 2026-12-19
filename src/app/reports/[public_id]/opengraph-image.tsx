import { ImageResponse } from "next/og";
import { getPublicReportByPublicId } from "@/lib/db/reports";
import { buildReportOgViewModel } from "@/lib/reports/og-summary";

export const alt = "FriendlyToken saved LLM cost optimisation report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ public_id: string }>;
}) {
  const { public_id } = await params;

  let report = null;
  try {
    report = await getPublicReportByPublicId(public_id);
  } catch {
    report = null;
  }

  const vm = buildReportOgViewModel(report);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF7F2",
          color: "#1C1216",
          fontFamily: "sans-serif",
          border: "1px solid #E5DDD1",
        }}
      >
        {/* Top Burgundy Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#260614",
            padding: "28px 56px",
            color: "#FAF7F2",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <svg width="34" height="34" viewBox="0 0 32 32" fill="none">
              <path
                d="M16 3L27.5 9.5V22.5L16 29L4.5 22.5V9.5L16 3Z"
                stroke="#FAF7F2"
                strokeWidth="1.8"
              />
              <path
                d="M10.5 19.2L16 16L21.5 19.2"
                stroke="#D95D87"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="16" cy="16" r="2.6" fill="#E9C87B" />
            </svg>
            <div
              style={{
                fontSize: 30,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontFamily: "serif",
              }}
            >
              FriendlyToken
            </div>
          </div>

          <div
            style={{
              display: "flex",
              padding: "7px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(233,200,123,0.45)",
              backgroundColor: "rgba(233,200,123,0.12)",
              color: "#E9C87B",
              fontSize: 18,
              fontWeight: 500,
            }}
          >
            {vm.available ? "Saved report" : "Report preview"}
          </div>
        </div>

        {/* Main Content */}
        {vm.available ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "36px 56px 24px",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    fontSize: 24,
                    color: "#53434A",
                    fontWeight: 500,
                  }}
                >
                  {vm.heading}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    gap: "18px",
                    marginTop: "10px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 82,
                      fontWeight: 700,
                      color: "#B5174D",
                      letterSpacing: "-0.03em",
                      lineHeight: 1,
                      fontFamily: "serif",
                    }}
                  >
                    {vm.monthlySavingsText}
                  </div>
                  {vm.savingsPercentText && (
                    <div
                      style={{
                        display: "flex",
                        padding: "8px 16px",
                        borderRadius: "999px",
                        backgroundColor: "rgba(21,110,108,0.12)",
                        color: "#156E6C",
                        fontSize: 22,
                        fontWeight: 600,
                      }}
                    >
                      {vm.savingsPercentText}
                    </div>
                  )}
                </div>
                <div
                  style={{
                    marginTop: "10px",
                    fontSize: 24,
                    color: "#2A0818",
                    fontWeight: 500,
                  }}
                >
                  {`${vm.annualSavingsText} estimated annual savings`}
                </div>
              </div>
            </div>

            {/* Current vs Optimised Comparison Row */}
            <div
              style={{
                display: "flex",
                gap: "24px",
                marginTop: "36px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "22px 28px",
                  borderRadius: "16px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid rgba(42,8,24,0.14)",
                }}
              >
                <div style={{ fontSize: 18, color: "#706067" }}>
                  Current monthly spend
                </div>
                <div
                  style={{
                    marginTop: "6px",
                    fontSize: 40,
                    fontWeight: 600,
                    color: "#2A0818",
                    fontFamily: "serif",
                  }}
                >
                  {vm.currentMonthlyText}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: "22px 28px",
                  borderRadius: "16px",
                  backgroundColor: "#F2F8F7",
                  border: "1px solid rgba(21,110,108,0.28)",
                }}
              >
                <div style={{ fontSize: 18, color: "#115553" }}>
                  Optimised monthly spend
                </div>
                <div
                  style={{
                    marginTop: "6px",
                    fontSize: 40,
                    fontWeight: 600,
                    color: "#156E6C",
                    fontFamily: "serif",
                  }}
                >
                  {vm.optimizedMonthlyText}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "48px 56px",
              flex: 1,
            }}
          >
            <div
              style={{
                fontSize: 54,
                fontWeight: 600,
                color: "#2A0818",
                fontFamily: "serif",
              }}
            >
              {vm.heading}
            </div>
            <div
              style={{
                marginTop: "16px",
                fontSize: 26,
                color: "#53434A",
                maxWidth: "820px",
              }}
            >
              {vm.sublabel}
            </div>
          </div>
        )}

        {/* Footer Strip separating Meterline assumption cleanly */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "22px 56px",
            backgroundColor: vm.meterlineAdditionalText ? "#260614" : "#F3EDE4",
            color: vm.meterlineAdditionalText ? "#FAF7F2" : "#53434A",
            fontSize: 19,
            borderTop: vm.meterlineAdditionalText
              ? "none"
              : "1px solid rgba(42,8,24,0.1)",
          }}
        >
          <div>{vm.sublabel}</div>
          {vm.meterlineAdditionalText ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                color: "#E9C87B",
                fontWeight: 600,
              }}
            >
              <span>Additional with Meterline (20% assumption):</span>
              <span>{vm.meterlineAdditionalText}</span>
            </div>
          ) : (
            <div style={{ fontWeight: 500, color: "#2A0818" }}>
              Private details excluded
            </div>
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
