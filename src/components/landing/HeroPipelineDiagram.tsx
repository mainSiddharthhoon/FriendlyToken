"use client";

export function HeroPipelineDiagram() {
  return (
    <div className="rounded-2xl border border-[#2A0818]/14 bg-[#FFFFFF] p-5 shadow-[0_24px_60px_-24px_rgba(42,8,24,0.14)] sm:p-7">
      <div className="flex items-center justify-between gap-3 border-b border-[#2A0818]/10 pb-4">
        <p className="text-[15px] font-semibold text-[#2A0818]">
          Example savings report
        </p>
        <span className="rounded-full bg-[#F3EDE4] px-3 py-0.5 text-xs font-medium text-[#53434A]">
          Sample
        </span>
      </div>

      {/* Spending before vs after */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[#2A0818]/10 bg-[#FAF7F2] p-4">
          <p className="text-sm text-[#53434A]">Current monthly cost</p>
          <p className="font-display mt-1 text-3xl font-normal text-[#2A0818] tabular-nums">
            $13,570
          </p>
          <p className="mt-1 text-xs text-[#706067]">Across 3 workloads</p>
        </div>

        <div className="rounded-xl border border-[#156E6C]/25 bg-[#F2F8F7] p-4">
          <p className="text-sm text-[#115553]">Optimised monthly cost</p>
          <p className="font-display mt-1 text-3xl font-normal text-[#156E6C] tabular-nums">
            $1,709
          </p>
          <p className="mt-1 text-xs font-medium text-[#156E6C] tabular-nums">
            Save $11,861/month (87%)
          </p>
        </div>
      </div>

      {/* Flow connector */}
      <div className="my-2 flex justify-center" aria-hidden="true">
        <svg viewBox="0 0 120 20" className="h-5 w-32 overflow-visible">
          <path
            d="M60 0 L60 18"
            fill="none"
            stroke="#2A0818"
            strokeOpacity="0.28"
            strokeWidth="1.5"
            className="hero-flow-line"
          />
          <circle cx="60" cy="17" r="2.8" fill="#B5174D" />
        </svg>
      </div>

      {/* Concise recommended changes */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2A0818]/10 bg-[#FAF7F2] px-4 py-3 text-sm">
          <span className="font-medium text-[#2A0818]">
            Support chat → Sonnet 5.5 + routing
          </span>
          <span className="shrink-0 font-mono font-semibold text-[#B5174D] tabular-nums">
            -$6,702/mo
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2A0818]/10 bg-[#FAF7F2] px-4 py-3 text-sm">
          <span className="font-medium text-[#2A0818]">
            Ticket tagging → GPT-6 Luna + caching &amp; batch
          </span>
          <span className="shrink-0 font-mono font-semibold text-[#B5174D] tabular-nums">
            -$4,774/mo
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2A0818]/10 bg-[#FAF7F2] px-4 py-3 text-sm">
          <span className="font-medium text-[#2A0818]">
            Code review → Sonnet 5.5 + caching
          </span>
          <span className="shrink-0 font-mono font-semibold text-[#B5174D] tabular-nums">
            -$385/mo
          </span>
        </div>
      </div>

      {/* Separate Meterline line */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#260614] px-4 py-3.5 text-sm text-[#FAF7F2]">
        <span>Additional estimated savings with Meterline (20% assumption)</span>
        <span className="font-mono font-semibold text-[#E9C87B] tabular-nums">
          +$342/mo
        </span>
      </div>
    </div>
  );
}
