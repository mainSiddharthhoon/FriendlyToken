import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { UnsubscribePriceAlertClient } from "@/components/leads/UnsubscribePriceAlertClient";
import { validateUnsubscribeToken } from "@/lib/validation/price-alert-schema";

export const metadata: Metadata = {
  title: "Unsubscribe from Price Alerts",
  robots: { index: false, follow: false },
};

async function UnsubscribeContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const resolved = await searchParams;
  const rawToken = Array.isArray(resolved.token)
    ? resolved.token[0]
    : resolved.token;
  const validToken = validateUnsubscribeToken(rawToken);

  if (!validToken) {
    return (
      <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-8 shadow-sm sm:p-10">
        <h1 className="font-display text-3xl font-normal tracking-[-0.02em] text-[#2A0818]">
          Invalid unsubscribe link
        </h1>
        <p className="mt-3 text-[16px] leading-relaxed text-[#53434A]">
          This link is missing a valid unsubscribe token or may have been
          rotated after a new subscription.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#2A0818] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3E0D24]"
        >
          Return to FriendlyToken
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-8 shadow-sm sm:p-10">
      <h1 className="font-display text-3xl font-normal tracking-[-0.02em] text-[#2A0818]">
        Unsubscribe from price-drop alerts
      </h1>
      <p className="mt-3 text-[16px] leading-relaxed text-[#53434A]">
        Confirm below to stop receiving future catalogue price-drop emails for
        this subscription.
      </p>
      <UnsubscribePriceAlertClient token={validToken} />
    </div>
  );
}

export default function UnsubscribePriceAlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2]">
      <Header />
      <main id="main-content" className="flex-1">
        <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-8 text-base text-[#53434A]">
                Loading unsubscribe confirmation…
              </div>
            }
          >
            <UnsubscribeContent searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
      <Footer />
    </div>
  );
}
