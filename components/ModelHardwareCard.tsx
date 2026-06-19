import { ModelOnBuild } from "@/lib/types";
import { MemoryBar } from "./MemoryBar";
import { SpeedBadge } from "./SpeedBadge";
import { AffiliateButton } from "./AffiliateButton";
import { WatchBuild } from "./WatchBuild";

const CATEGORY_LABEL: Record<string, string> = {
  apple: "Apple Silicon",
  "nvidia-single": "Single GPU",
  "nvidia-multi": "Multi-GPU",
  dgx: "DGX",
};

const BADGE_TONE: Record<string, string> = {
  Recommended: "bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/40",
  Minimum: "bg-transparent text-[var(--muted)] border-[var(--rule)]",
  Fastest: "bg-transparent text-[var(--foreground)] border-[var(--rule)]",
};

export function ModelHardwareCard({
  item,
  badges = [],
}: {
  item: ModelOnBuild;
  badges?: string[];
}) {
  const { build, fit } = item;
  const isRecommended = badges.includes("Recommended");

  return (
    <div className={`rounded-2xl p-6 ${isRecommended ? "card-recommended" : "card"}`}>
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {badges.map((b) => (
                <span
                  key={b}
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                    BADGE_TONE[b] ?? BADGE_TONE.Minimum
                  }`}
                >
                  {b}
                </span>
              ))}
            </div>
          )}
          <h3 className="font-semibold text-[var(--foreground)] text-lg tracking-tight">
            {build.name}
          </h3>
          <span className="text-xs text-[var(--muted)]">
            {CATEGORY_LABEL[build.category] ?? build.category}
          </span>
        </div>
        <div className="text-2xl font-bold text-[var(--foreground)] tracking-tight tabular-nums shrink-0">
          ${build.priceUSD.toLocaleString()}
        </div>
      </div>

      {/* Quant */}
      <div className="flex items-center gap-2 text-sm mt-3 mb-3">
        <span className="font-mono text-[var(--foreground)]">{fit.bestQuantization.name}</span>
        <span className="text-[var(--muted-2)]">•</span>
        <span className="text-[var(--muted)] capitalize">
          {fit.bestQuantization.quality.replace("-", " ")}
        </span>
      </div>

      <div className="mb-4">
        <MemoryBar
          usagePercent={fit.memoryUsagePercent}
          usedGB={fit.memoryUsageGB}
          totalGB={build.memoryGB}
        />
      </div>

      <div className="mb-5">
        <SpeedBadge tier={fit.speedTier} tokensPerSecond={fit.estimatedTokensPerSecond} />
      </div>

      <AffiliateButton link={build.affiliate} priceUSD={build.priceUSD} buildId={build.id} />
      <WatchBuild
        buildId={build.id}
        buildName={build.name}
        priceUSD={build.priceUSD}
        budgetUsd={build.priceUSD}
      />
    </div>
  );
}
