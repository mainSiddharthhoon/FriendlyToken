import { LockIcon } from "@/components/ui/Icons";

interface SaveReportFormProps {
  persisted?: boolean;
}

export function SaveReportForm({ persisted = false }: SaveReportFormProps) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#2A0818]/12 bg-[#FFFFFF] px-6 py-4 text-sm text-[#53434A] sm:flex-row sm:items-center">
      <span>
        {persisted
          ? "Analysis saved."
          : "Report calculated."}{" "}
        Email delivery and public share links are planned for a future release.
      </span>
      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-[#706067]">
        <LockIcon className="h-3.5 w-3.5 text-[#156E6C]" />
        No email or personal details stored
      </span>
    </div>
  );
}
