import { Suspense } from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PublicReportView } from "@/components/reports/PublicReportView";
import { getPublicDemoReport } from "@/lib/reports/public-report";
import { formatUsdCompact } from "@/lib/utils/currency";

export async function generateMetadata({
  params,
}: PageProps<"/report/[reportId]">): Promise<Metadata> {
  const { reportId } = await params;
  const report = getPublicDemoReport(reportId);
  const savings = formatUsdCompact(
    report.results.portfolioTotalSavingsWithMeterline
  );

  return {
    title: `${report.title} (${savings}/mo potential savings)`,
    description:
      "Public FriendlyToken cost optimisation report. Email and company details are stripped from public report URLs.",
    openGraph: {
      title: `FriendlyToken Report — ${savings}/mo Potential Savings`,
      description:
        "Deterministic LLM cost breakdown across model downgrades, routing, prompt caching, and batch pricing.",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `FriendlyToken Report — ${savings}/mo Potential Savings`,
      description:
        "Deterministic LLM cost breakdown across model downgrades, routing, prompt caching, and batch pricing.",
    },
  };
}

async function ReportContent({
  params,
}: {
  params: Promise<{ reportId: string }>;
}) {
  const { reportId } = await params;
  const report = getPublicDemoReport(reportId);
  return <PublicReportView report={report} />;
}

export default function PublicReportPage({
  params,
}: PageProps<"/report/[reportId]">) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2]">
      <Header />
      <main id="main-content" className="flex-1 overflow-x-clip">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-20 text-base text-[#53434A] sm:px-6 lg:px-8">
              Loading cost optimisation report…
            </div>
          }
        >
          <ReportContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
