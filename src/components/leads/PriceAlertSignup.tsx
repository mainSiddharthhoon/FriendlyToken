interface PriceAlertSignupProps {
  trackedModelIds: string[];
}

export function PriceAlertSignup({ trackedModelIds }: PriceAlertSignupProps) {
  const uniqueModels = Array.from(new Set(trackedModelIds));

  return (
    <div className="rounded-xl border border-[#2A0818]/12 bg-[#FFFFFF] px-4 py-3.5 text-sm text-[#53434A]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-[#2A0818]">
          Price-drop alerts coming soon
        </span>
        {uniqueModels.length > 0 && (
          <span translate="no" className="font-mono text-xs text-[#706067]">
            {uniqueModels.join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}
