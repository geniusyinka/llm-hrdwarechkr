"use client";

import { useMemo, useState } from "react";
import { Build, SortStrategy } from "@/lib/types";
import { getModelsForBuild } from "@/lib/builds";
import { formatSpeed, formatMemory, formatParams, getSpeedTierInfo } from "@/lib/utils";
import modelsData from "@/data/models.json";
import { ModelEntry } from "@/lib/types";

const models = modelsData.models as ModelEntry[];

const SORTS: { key: SortStrategy; label: string }[] = [
  { key: "largest", label: "Largest" },
  { key: "fastest", label: "Fastest" },
  { key: "best-fit", label: "Best fit" },
];

export function BuildModels({ build }: { build: Build }) {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<SortStrategy>("largest");

  const list = useMemo(
    () => (open ? getModelsForBuild(build, models, sort) : []),
    [open, build, sort]
  );

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-sm text-[var(--accent)] hover:opacity-80 transition-opacity"
      >
        <span>{open ? "Hide models" : "See all models & speeds"}</span>
        <svg
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="mt-3">
          <div className="flex items-center gap-1 mb-2">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSort(s.key)}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                  sort === s.key ? "pill-active" : "pill"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="max-h-80 overflow-y-auto rounded-lg border border-[var(--rule)] divide-y divide-[var(--rule)]">
            {list.map((cm) => {
              const tier = getSpeedTierInfo(cm.speedTier);
              return (
                <div
                  key={cm.model.id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm text-[var(--foreground)] truncate">
                      {cm.model.name}
                    </div>
                    <div className="text-xs text-[var(--muted)] font-mono truncate">
                      {cm.bestQuantization.name} · {formatParams(cm.model.parametersBillions)} ·{" "}
                      {formatMemory(cm.memoryUsageGB)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`text-sm font-mono ${tier.color}`}>
                      {formatSpeed(cm.estimatedTokensPerSecond)}
                    </div>
                    <div className="text-[11px] text-[var(--muted-2)]">{tier.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
