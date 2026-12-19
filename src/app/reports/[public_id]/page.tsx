import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PublicReportView } from "@/components/reports/PublicReportView";
import { AlertIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { getPublicReportByPublicId } from "@/lib/db/reports";
import { formatUsdCompact } from "@/lib/utils/currency";

export async function generateMetadata({
  params,
}: PageProps<"/reports/[public_id]">): Promise<Metadata> {
  const { public_id } = await params;

  try {
    const report = await getPublicReportByPublicId(public_id);
    if (!report) {
      return {
        title: "Report Not Found",
        robots: { index: false, follow: false },
      };
    }

    const monthlySavings = formatUsdCompact(
      report.results.portfolioPreMeterlineSavings
    );

    return {
      title: `${report.title} (${monthlySavings}/mo savings)`,
      description:
        "Saved FriendlyToken LLM cost optimisation report. Email addresses and company details are excluded from public URLs.",
      openGraph: {
        title: `FriendlyToken Report — ${monthlySavings}/mo Estimated Savings`,
        description:
          "Deterministic LLM cost comparison across model downgrades, routing, prompt caching, and batch pricing.",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `FriendlyToken Report — ${monthlySavings}/mo Estimated Savings`,
        description:
          "Deterministic LLM cost comparison across model downgrades, routing, prompt caching, and batch pricing.",
      },
    };
  } catch {
    return {
      title: "Saved Cost Optimisation Report",
      robots: { index: false, follow: false },
    };
  }
}

function ReportMissingState({
  heading,
  description,
}: {
  heading: string;
  description: string;
}) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-8 shadow-sm sm:p-10">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDF5E6] text-[#B86B11]">
            <AlertIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-normal tracking-[-0.02em] text-[#2A0818] sm:text-4xl">
              {heading}
            </h1>
            <p className="mt-3 text-[16.5px] leading-relaxed text-[#53434A]">
              {description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/#optimizer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#2A0818] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3E0D24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]"
              >
                Analyse my costs
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/report/demo-saas-support"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#2A0818]/20 bg-[#FAF7F2] px-6 text-sm font-medium text-[#2A0818] transition-colors hover:border-[#2A0818]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]"
              >
                View sample report
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

async function PublicReportContent({
  params,
}: {
  params: Promise<{ public_id: string }>;
}) {
  const { public_id } = await params;

  let report = null;
  let loadFailed = false;
  try {
    report = await getPublicReportByPublicId(public_id);
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <ReportMissingState
        heading="Unable to load saved report"
        description="The report service is temporarily unable to retrieve this saved snapshot. Try refreshing in a moment, or run a fresh analysis."
      />
    );
  }

  if (!report) {
    return (
      <ReportMissingState
        heading="Saved report not found"
        description="We could not find a saved optimisation report matching that public link. The link may be malformed or unavailable."
      />
    );
  }

  return <PublicReportView report={report} />;
}

export default function PublicSavedReportPage({
  params,
}: PageProps<"/reports/[public_id]">) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2]">
      <Header />
      <main id="main-content" className="flex-1 overflow-x-clip">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-20 text-base text-[#53434A] sm:px-6 lg:px-8">
              Loading saved cost optimisation report…
            </div>
          }
        >
          <PublicReportContent params={params} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
