import { CompatibleModel, HardwarePreset } from "@/lib/types";
import { getFamilyColor, getCapabilityColor, capitalize, formatParams } from "@/lib/utils";
import { MemoryBar } from "./MemoryBar";
import { SpeedBadge } from "./SpeedBadge";
import { CopyButton } from "./CopyButton";

interface ModelCardProps {
  compatibleModel: CompatibleModel;
  hardware: HardwarePreset;
  isRecommended?: boolean;
  showCloudComparison?: boolean;
}

export function ModelCard({
  compatibleModel,
  hardware,
  isRecommended = false,
  showCloudComparison = false,
}: ModelCardProps) {
  const { model, bestQuantization, memoryUsageGB, memoryUsagePercent, estimatedTokensPerSecond, speedTier } =
    compatibleModel;
  const familyColors = getFamilyColor(model.family);
  const ollamaCommand = `ollama run ${model.ollamaName}`;

  return (
    <div
      className={`rounded-2xl p-5 transition-all duration-300 ${
        isRecommended ? "card-recommended" : "card"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="font-semibold text-[var(--foreground)] text-lg tracking-tight">{model.name}</h3>
          <div className="flex items-center gap-2 mt-1.5">
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-md ${familyColors.color} ${familyColors.bgColor}`}
            >
              {model.family}
            </span>
            <span className="text-xs text-[var(--muted)] font-mono">
              {formatParams(model.parametersBillions)}
            </span>
          </div>
        </div>
        {isRecommended && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40">
            Top Pick
          </span>
        )}
      </div>

      {/* Quantization info */}
      <div className="mb-4">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-mono text-[var(--foreground)]">{bestQuantization.name}</span>
          <span className="text-[var(--muted-2)]">•</span>
          <span className="text-[var(--muted)] capitalize">{bestQuantization.quality.replace("-", " ")}</span>
        </div>
      </div>

      {/* Memory bar */}
      <div className="mb-4">
        <MemoryBar
          usagePercent={memoryUsagePercent}
          usedGB={memoryUsageGB}
          totalGB={hardware.memoryGB}
        />
      </div>

      {/* Speed */}
      <div className="mb-4">
        <SpeedBadge
          tier={speedTier}
          tokensPerSecond={estimatedTokensPerSecond}
          showCloudComparison={showCloudComparison}
        />
      </div>

      {/* Capabilities */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {model.capabilities.map((cap) => {
          const capColors = getCapabilityColor(cap);
          return (
            <span
              key={cap}
              className={`badge px-2 py-0.5 rounded ${capColors.color} ${capColors.bgColor}`}
            >
              {capitalize(cap)}
            </span>
          );
        })}
      </div>

      {/* Ollama command */}
      <div className="flex items-center gap-2 code-block rounded-lg p-2.5">
        <code className="flex-1 text-xs text-[var(--muted)] truncate">
          {ollamaCommand}
        </code>
        <CopyButton text={ollamaCommand} />
      </div>
    </div>
  );
}
