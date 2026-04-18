import { SpeedTier } from "@/lib/types";
import { formatSpeed } from "@/lib/utils";

// Cloud benchmark: average of GPT-4o and Claude 3.5 Sonnet (~90 t/s)
const CLOUD_BENCHMARK_TPS = 90;

interface SpeedBadgeProps {
  tier: SpeedTier;
  tokensPerSecond: number;
  showCloudComparison?: boolean;
}

function getSpeedTierStyle(tier: SpeedTier) {
  switch (tier) {
    case "fast":
      return { label: "Fast", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    case "good":
      return { label: "Good", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" };
    case "slow":
      return { label: "Slow", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" };
    case "very-slow":
      return { label: "Very Slow", color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
  }
}

export function SpeedBadge({ tier, tokensPerSecond, showCloudComparison = false }: SpeedBadgeProps) {
  const style = getSpeedTierStyle(tier);
  const cloudPercentage = Math.round((tokensPerSecond / CLOUD_BENCHMARK_TPS) * 100);

  return (
    <div className="flex flex-col gap-2">
      <div className={`speed-badge inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${style.bg} border ${style.border}`}>
        <svg className={`w-3.5 h-3.5 ${style.color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className={`font-medium ${style.color}`}>{style.label}</span>
        <span className="text-zinc-500">•</span>
        <span className="text-zinc-400">{formatSpeed(tokensPerSecond)}</span>
      </div>
      {showCloudComparison && (
        <div className="flex items-center gap-2 text-xs">
          <svg className="w-3 h-3 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
          <span className={`font-mono ${
            cloudPercentage >= 100 ? "text-emerald-400" :
            cloudPercentage >= 70 ? "text-cyan-400" :
            cloudPercentage >= 40 ? "text-amber-400" : "text-rose-400"
          }`}>
            {cloudPercentage}%
          </span>
          <span className="text-zinc-600">of cloud speed</span>
        </div>
      )}
    </div>
  );
}
