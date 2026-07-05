"use client";

import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ModelPicker } from "@/components/ModelPicker";
import { ModelHardwareCard } from "@/components/ModelHardwareCard";
import { getHardwareForModel } from "@/lib/builds";
import { formatSpeed, formatParams, capitalize } from "@/lib/utils";
import { Build, ModelEntry, ModelOnBuild } from "@/lib/types";
import buildsData from "@/data/builds.json";
import modelsData from "@/data/models.json";

const builds = buildsData.builds as Build[];
const models = modelsData.models as ModelEntry[];

const DEFAULT_MODEL = "glm-4.6";

const CATEGORY_LABEL: Record<string, string> = {
  apple: "Apple Silicon",
  "nvidia-single": "Single GPU",
  "nvidia-multi": "Multi GPU",
  dgx: "DGX",
};

export default function RunPage() {
  const [modelId, setModelId] = useState(
    models.some((m) => m.id === DEFAULT_MODEL) ? DEFAULT_MODEL : models[0].id
  );

  const model = models.find((m) => m.id === modelId) ?? models[0];
  const report = useMemo(() => getHardwareForModel(model, builds), [model]);

  // Dedup the three picks into highlight cards, merging labels when a build
  // wins more than one category.
  const highlights = useMemo(() => {
    const picks: { item: ModelOnBuild; labels: string[] }[] = [];
    const add = (item: ModelOnBuild | null, label: string) => {
      if (!item) return;
      const existing = picks.find((p) => p.item.build.id === item.build.id);
      if (existing) existing.labels.push(label);
      else picks.push({ item, labels: [label] });
    };
    add(report.recommended, "Recommended");
    add(report.minimum, "Minimum");
    add(report.fastest, "Fastest");
    return picks;
  }, [report]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Can I run it?
          </h1>
          <p className="mt-3 text-[var(--muted)] text-lg leading-relaxed max-w-2xl">
            Pick a model. We&apos;ll show you the cheapest hardware that runs it,
            the box we&apos;d actually recommend, and the fastest option, with
            real token per second estimates.
          </p>
        </div>

        {/* Picker */}
        <div className="stat-card rounded-2xl p-6 mb-6">
          <label className="block text-sm font-medium text-[var(--muted)] mb-3">
            Which model do you want to run?
          </label>
          <ModelPicker models={models} selectedId={modelId} onSelect={setModelId} />

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[var(--foreground)] font-semibold">{model.name}</span>
            <span className="text-[var(--muted-2)]">•</span>
            <span className="font-mono text-[var(--muted)]">{formatParams(model.parametersBillions)}</span>
            <span className="text-[var(--muted-2)]">•</span>
            <span className="text-[var(--muted)]">{model.family}</span>
            <div className="flex flex-wrap gap-1.5 ml-1">
              {model.capabilities.map((c) => (
                <span key={c} className="badge px-2 py-0.5 rounded text-[var(--muted)]">
                  {capitalize(c)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {report.runnable.length === 0 ? (
          <div className="card rounded-2xl p-8 text-center">
            <p className="text-[var(--foreground)] font-medium">
              Nothing in our catalog can run {model.name}.
            </p>
            <p className="text-sm text-[var(--muted)] mt-2 leading-relaxed">
              At {formatParams(model.parametersBillions)} parameters it needs more
              memory than any build we list. This is a model you rent in the
              cloud, not one you run at home.
            </p>
          </div>
        ) : (
          <>
            {/* Highlights */}
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
                Runs on {report.runnable.length} build
                {report.runnable.length !== 1 ? "s" : ""}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12 stagger-children">
              {highlights.map(({ item, labels }) => (
                <ModelHardwareCard key={item.build.id} item={item} badges={labels} />
              ))}
            </div>

            {/* Full list */}
            <div className="border-t border-[var(--rule)] pt-8">
              <h2 className="text-lg font-semibold text-[var(--foreground)] tracking-tight mb-4">
                Every build that runs {model.name}
              </h2>
              <div className="rounded-xl border border-[var(--rule)] divide-y divide-[var(--rule)] overflow-hidden">
                {report.runnable.map(({ build, fit }) => (
                  <div
                    key={build.id}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm text-[var(--foreground)] truncate">
                        {build.name}
                      </div>
                      <div className="text-xs text-[var(--muted)] truncate">
                        {CATEGORY_LABEL[build.category] ?? build.category} ·{" "}
                        <span className="font-mono">{fit.bestQuantization.name}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 shrink-0">
                      <span className="text-sm font-mono text-[var(--muted)] tabular-nums hidden sm:inline">
                        {formatSpeed(fit.estimatedTokensPerSecond)}
                      </span>
                      <span className="text-sm font-semibold text-[var(--foreground)] tabular-nums">
                        ${build.priceUSD.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <p className="mt-10 text-xs text-[var(--muted-2)] leading-relaxed">
          Token per second figures are estimates derived from memory bandwidth,
          not benchmarks.
          &quot;Recommended&quot; means the cheapest build that runs this model at
          good quality and usable speed. Some links are affiliate links.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
