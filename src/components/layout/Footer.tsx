import Link from "next/link";
import { LogoMark } from "@/components/ui/Icons";

export function Footer() {
  return (
    <footer className="border-t border-[#2A0818]/12 bg-[#260614] text-[#FAF7F2]">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-6 w-6 text-[#FAF7F2]" />
            <span
              translate="no"
              className="font-display text-xl font-medium tracking-tight text-[#FAF7F2]"
            >
              FriendlyToken
            </span>
          </div>
          <p className="text-sm text-[#D7C7CE]">
            AI cost comparison and workload optimisation. Meterline estimates use
            a 20% committed-capacity assumption.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-[#D7C7CE]"
        >
          <Link
            href="/#optimizer"
            className="rounded transition-colors hover:text-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
          >
            Optimiser
          </Link>
          <Link
            href="/#models"
            className="rounded transition-colors hover:text-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
          >
            Models &amp; prices
          </Link>
          <Link
            href="/report/demo-saas-support"
            className="rounded transition-colors hover:text-[#FAF7F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E9C87B]"
          >
            Sample report
          </Link>
        </nav>
      </div>
    </footer>
  );
}
