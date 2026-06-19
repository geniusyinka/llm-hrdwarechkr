import { BuildResult, CompatibleModel } from "@/lib/types";
import { formatSpeed, getSpeedTierInfo } from "@/lib/utils";
import { AffiliateButton } from "./AffiliateButton";
import { WatchBuild } from "./WatchBuild";
import { BuildModels } from "./BuildModels";

const CATEGORY_LABEL: Record<string, string> = {
  apple: "Apple Silicon",
  "nvidia-single": "Single GPU",
  "nvidia-multi": "Multi-GPU",
  dgx: "DGX",
};

const VERDICT_META: Record<
  BuildResult["economics"]["verdict"],
  { label: string; color: string }
> = {
  "worth-it": { label: "Worth it", color: "text-[var(--accent)]" },
  marginal: { label: "Marginal vs cloud", color: "text-[var(--foreground)]" },
  "cloud-wins": { label: "Cloud wins on cost", color: "text-[var(--muted)]" },
};

function verdictLine(r: BuildResult): string {
  const { verdict, breakEvenYears } = r.economics;
  const years = breakEvenYears ? `~${breakEvenYears.toFixed(1)} yr` : "never";
  if (verdict === "worth-it") {
    return `Heavy daily use outpaces a $200/mo cloud sub. Pays for itself in ${years}.`;
  }
  if (verdict === "marginal") {
    return `Roughly trades even with a $200/mo cloud sub (${years} to break even). Buy it for control, not pure savings.`;
  }
  return `A $200/mo cloud sub gives you more tokens for less. Worth it for privacy and offline use, not cost.`;
}

export function BuildCard({
  result,
  budgetUsd,
  isTopPick = false,
  focus,
}: {
  result: BuildResult;
  budgetUsd: number;
  isTopPick?: boolean;
  // When the user is checking a specific model against their budget.
  focus?: { modelName: string; fit: CompatibleModel };
}) {
  const { build, flagship, headroomLabel, modelCount, economics } = result;
  const verdict = VERDICT_META[economics.verdict];

  return (
    <div className={`rounded-2xl p-6 ${isTopPick ? "card-recommended" : "card"}`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[var(--foreground)] text-lg tracking-tight">
              {build.name}
            </h3>
            {isTopPick && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40">
                Best value
              </span>
            )}
          </div>
          <span className="text-xs text-[var(--muted)]">
            {CATEGORY_LABEL[build.category] ?? build.category}
          </span>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xl font-bold text-[var(--foreground)] tracking-tight tabular-nums">
            ${build.priceUSD.toLocaleString()}
          </div>
        </div>
      </div>

      <p className="text-sm text-[var(--muted)] leading-relaxed mt-3 mb-5">
        {build.blurb}
      </p>

      {/* Specs */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <Spec label="Memory" value={`${build.memoryGB}`} unit="GB" />
        <Spec label="Bandwidth" value={`${build.memoryBandwidthGBs}`} unit="GB/s" />
        <Spec label="Power" value={`${build.powerWatts}`} unit="W" />
      </div>

      {/* What it runs */}
      <div className="border-t border-[var(--rule)] pt-4 mb-4">
        <div className="text-xs uppercase tracking-wider text-[var(--muted-2)] mb-2">
          What it runs
        </div>
        {focus && (
          <div className="mb-3 rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--foreground)] truncate">
                {focus.modelName}
              </span>
              <span className={`text-sm font-mono ${getSpeedTierInfo(focus.fit.speedTier).color}`}>
                {formatSpeed(focus.fit.estimatedTokensPerSecond)}
              </span>
            </div>
            <div className="text-xs text-[var(--muted)] font-mono mt-0.5">
              {focus.fit.bestQuantization.name} ·{" "}
              {focus.fit.bestQuantization.quality.replace("-", " ")} ·{" "}
              {Math.round(focus.fit.memoryUsagePercent)}% of memory
            </div>
          </div>
        )}
        <div className="text-sm text-[var(--foreground)] font-medium">
          {headroomLabel}
        </div>
        {flagship && (
          <div className="text-sm text-[var(--muted)] mt-1">
            e.g. <span className="text-[var(--foreground)]">{flagship.model.name}</span>{" "}
            at{" "}
            <span className="font-mono text-[var(--foreground)]">
              {formatSpeed(economics.flagshipTps)}
            </span>{" "}
            · {modelCount} models fit
          </div>
        )}
        <BuildModels build={build} />
      </div>

      {/* Reality check */}
      <div className="border-t border-[var(--rule)] pt-4 mb-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs uppercase tracking-wider text-[var(--muted-2)]">
            vs cloud
          </span>
          <span className={`text-xs font-semibold ${verdict.color}`}>
            {verdict.label}
          </span>
        </div>
        <p className="text-sm text-[var(--muted)] leading-relaxed">
          {verdictLine(result)}
        </p>
      </div>

      <AffiliateButton
        link={build.affiliate}
        priceUSD={build.priceUSD}
        buildId={build.id}
      />

      <WatchBuild
        buildId={build.id}
        buildName={build.name}
        priceUSD={build.priceUSD}
        budgetUsd={budgetUsd}
      />
    </div>
  );
}

function Spec({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="stat-card rounded-xl p-3">
      <div className="text-[11px] uppercase tracking-wider text-[var(--muted-2)] mb-1">
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-bold text-[var(--foreground)] tabular-nums">
          {value}
        </span>
        <span className="text-xs text-[var(--muted)]">{unit}</span>
      </div>
    </div>
  );
}
