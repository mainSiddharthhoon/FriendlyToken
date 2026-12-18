"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  CloseIcon,
  LogoMark,
  MenuIcon,
} from "@/components/ui/Icons";

const NAV_LINKS = [
  { href: "/#optimizer", label: "Optimiser" },
  { href: "/#models", label: "Models & prices" },
  { href: "/report/demo-saas-support", label: "Sample report" },
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#2A0818]/10 bg-[#FAF7F2]/94 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 rounded-full py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
        >
          <LogoMark className="h-7 w-7 text-[#2A0818] transition-transform duration-200 group-hover:scale-105" />
          <span
            translate="no"
            className="font-display whitespace-nowrap text-[22px] font-medium tracking-tight text-[#2A0818]"
          >
            FriendlyToken
          </span>
        </Link>

        <div className="hidden items-center gap-7 lg:flex">
          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (item.href === "/#models") {
                    window.dispatchEvent(new Event("friendlytoken-open-models"));
                  }
                }}
                className="whitespace-nowrap rounded-md px-1 py-1 text-[15px] font-medium text-[#53434A] transition-colors duration-150 hover:text-[#1C1216] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/#optimizer"
            className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[#B5174D] px-5 text-sm font-medium text-[#FAF7F2] transition-colors duration-150 hover:bg-[#96103E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
          >
            Analyse my costs
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#2A0818]/18 bg-[#FFFFFF] text-[#2A0818] transition-colors hover:border-[#2A0818]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] lg:hidden"
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#2A0818]/10 bg-[#FAF7F2] px-4 py-5 lg:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1.5"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setMobileOpen(false);
                  if (item.href === "/#models") {
                    window.dispatchEvent(new Event("friendlytoken-open-models"));
                  }
                }}
                className="rounded-xl px-3.5 py-3 text-base font-medium text-[#2A0818] transition-colors hover:bg-[#F3EDE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#optimizer"
              onClick={() => setMobileOpen(false)}
              className="mt-3 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#B5174D] px-5 text-[15px] font-medium text-[#FAF7F2] transition-colors hover:bg-[#96103E]"
            >
              Analyse my costs
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
