"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { HeroPipelineDiagram } from "./HeroPipelineDiagram";

gsap.registerPlugin(useGSAP);

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-stagger", {
        y: 16,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        clearProps: "transform,opacity",
      }).from(
        ".hero-diagram-frame",
        {
          y: 18,
          opacity: 0,
          duration: 0.6,
          clearProps: "transform,opacity",
        },
        "-=0.35"
      );

      const flowLines = gsap.utils.toArray<SVGPathElement>(".hero-flow-line");
      flowLines.forEach((path) => {
        const length = path.getTotalLength ? path.getTotalLength() : 24;
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          {
            strokeDashoffset: 0,
            duration: 0.55,
            delay: 0.25,
            ease: "power2.out",
            clearProps: "strokeDasharray,strokeDashoffset",
          }
        );
      });
    },
    { scope: containerRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#2A0818]/10 bg-[#FAF7F2]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(233,200,123,0.22)_0%,rgba(217,93,135,0.08)_45%,transparent_72%)]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="hero-stagger font-display text-[2.75rem] font-normal leading-[1.04] tracking-[-0.025em] text-[#2A0818] text-balance sm:text-[3.75rem] lg:text-[4.4rem]">
            Understand your AI spending. Spend smarter.
          </h1>

          <p className="hero-stagger mt-5 max-w-xl text-[18px] leading-[1.6] text-[#53434A] sm:text-[20px]">
            Compare models and discover where your AI workloads could cost less.
          </p>

          <div className="hero-stagger mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <a
              href="#optimizer"
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[#2A0818] px-7 text-[15px] font-medium text-[#FAF7F2] transition-colors duration-200 hover:bg-[#3E0D24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
            >
              Analyse my costs
              <ArrowRightIcon className="h-4 w-4" />
            </a>
            <Link
              href="/report/demo-saas-support"
              className="inline-flex h-12 items-center justify-center rounded-full border border-[#2A0818]/22 bg-[#FFFFFF] px-7 text-[15px] font-medium text-[#2A0818] transition-colors duration-200 hover:border-[#2A0818]/50 hover:bg-[#F3EDE4]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5174D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]"
            >
              View sample report
            </Link>
          </div>
        </div>

        <div className="hero-diagram-frame min-w-0 lg:col-span-6">
          <HeroPipelineDiagram />
        </div>
      </div>
    </section>
  );
}
