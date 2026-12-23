import type { QuickVerdictProps } from "@/types/components";

export function QuickVerdict({ verdict }: QuickVerdictProps) {
  return (
    <div className="bg-[#E6ECFA] rounded-2xl p-6 sm:p-8">
      <div className="text-xs font-bold text-accent-hover uppercase tracking-[0.08em] mb-3">
        Quick Verdict
      </div>
      <p className="text-lg sm:text-xl text-primary leading-relaxed">{verdict}</p>
    </div>
  );
}
