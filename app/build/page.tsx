"use client";

import { useState, useMemo } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BuildCard } from "@/components/BuildCard";
import { ModelPicker } from "@/components/ModelPicker";
import { evaluateBuild, getBuildsForBudget, getHardwareForModel } from "@/lib/builds";
import { Build, ModelEntry } from "@/lib/types";
import buildsData from "@/data/builds.json";
import modelsData from "@/data/models.json";

const builds = buildsData.builds as Build[];
const models = modelsData.models as ModelEntry[];

const BUDGET_PRESETS = [2000, 6000, 10000, 20000];
const MIN_BUDGET = 500;
const MAX_BUDGET = 25000;

// "Rent instead": the honest other half of banteg's argument. These earn via
// referral codes; swap the URLs for your own tagged links.
const CLOUD_OPTIONS: { name: string; blurb: string; url: string }[] = [
  {
    name: "RunPod",
    blurb: "Rent an H100/5090 by the hour and pay only while you generate.",
    url: "https://www.runpod.io/",
  },
  {
    name: "Lambda",
    blurb: "GPU cloud on demand, no hardware to babysit.",
    url: "https://lambda.ai/",
  },
  {
    name: "Vast.ai",
    blurb: "Cheapest spot GPUs from a global marketplace.",
    url: "https://vast.ai/",
  },
];

export default function BuildPage() {
  const [budget, setBudget] = useState(6000);
  const [modelId, setModelId] = useState("");

  const selectedModel = modelId ? models.find((m) => m.id === modelId) ?? null : null;

  // Default mode: best value builds in budget.
  const valueResults = useMemo(
    () => getBuildsForBudget(budget, builds, models),
    [budget]
  );

  // Model mode: only builds that run the chosen model within budget, ranked by
  // that model's tok/s, each carrying the model's fit for display.
  const modelResults = useMemo(() => {
    if (!selectedModel) return null;
    const report = getHardwareForModel(selectedModel, builds);
    const inBudget = report.runnable.filter((r) => r.build.priceUSD <= budget);
    inBudget.sort(
      (a, b) => b.fit.estimatedTokensPerSecond - a.fit.estimatedTokensPerSecond
    );
    return {
      cards: inBudget.map((r) => ({
        result: evaluateBuild(r.build, models),
        fit: r.fit,
      })),
      // Cheapest build that runs it at all, for the "nothing fits" hint.
      minimum: report.minimum,
    };
  }, [selectedModel, budget]);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            What should I buy?
          </h1>
          <p className="mt-3 text-[var(--muted)] text-lg leading-relaxed max-w-2xl">
            Set your budget. We rank the hardware that gives you the most usable
            local AI for the money, and tell you honestly when the cloud is the
            smarter buy.
          </p>
        </div>

        {/* Budget control */}
        <div className="stat-card rounded-2xl p-6 mb-6">
          <div className="flex items-baseline justify-between mb-4">
            <label className="text-sm font-medium text-[var(--muted)]">
              Your budget
            </label>
            <div className="text-3xl font-bold text-[var(--foreground)] tabular-nums tracking-tight">
              ${budget.toLocaleString()}
            </div>
          </div>

          <input
            type="range"
            min={MIN_BUDGET}
            max={MAX_BUDGET}
            step={100}
            value={Math.min(budget, MAX_BUDGET)}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
            aria-label="Budget"
          />

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {BUDGET_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBudget(preset)}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  budget === preset ? "pill-active" : "pill"
                }`}
              >
                ${preset.toLocaleString()}
              </button>
            ))}

            <div className="relative ml-auto">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                $
              </span>
              <input
                type="number"
                min={0}
                step={100}
                value={budget}
                onChange={(e) =>
                  setBudget(Math.max(0, Math.round(Number(e.target.value))))
                }
                aria-label="Custom budget"
                placeholder="Custom"
                className="input-dark rounded-lg w-36 pl-7 pr-3 py-1.5 text-sm tabular-nums"
              />
            </div>
          </div>

          {/* Optional: check a specific model against the budget */}
          <div className="mt-5 pt-5 border-t border-[var(--rule)]">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-[var(--muted)]">
                Want to run a specific model? (optional)
              </label>
              {selectedModel && (
                <button
                  type="button"
                  onClick={() => setModelId("")}
                  className="text-xs text-[var(--accent)] hover:opacity-80"
                >
                  Clear
                </button>
              )}
            </div>
            <ModelPicker
              models={models}
              selectedId={modelId}
              onSelect={setModelId}
              placeholder="e.g. GLM 4.6, Llama 3.3 70B…"
            />
          </div>
        </div>

        {/* Reality check banner */}
        <div className="rounded-2xl p-5 mb-8 border border-[var(--accent)]/30 bg-[var(--accent-soft)]">
          <p className="text-sm text-[var(--foreground)] leading-relaxed">
            <span className="font-semibold">The honest part:</span> for most
            people, a $200/mo cloud plan delivers more intelligence per dollar
            than any rig on this page. Buy local for privacy, control, offline
            use, or genuinely heavy daily generation, not to save money on
            day one.
          </p>
        </div>

        {/* Results */}
        {selectedModel && modelResults ? (
          <>
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
                {modelResults.cards.length} build
                {modelResults.cards.length !== 1 ? "s" : ""} run {selectedModel.name} under $
                {budget.toLocaleString()}
              </h2>
              {modelResults.cards.length > 0 && (
                <span className="text-sm text-[var(--muted)]">Fastest first</span>
              )}
            </div>

            {modelResults.cards.length === 0 ? (
              <div className="card rounded-2xl p-8 text-center text-[var(--muted)]">
                No build under ${budget.toLocaleString()} runs {selectedModel.name}.
                {modelResults.minimum && (
                  <>
                    {" "}
                    The cheapest that does is{" "}
                    <span className="text-[var(--foreground)] font-medium">
                      {modelResults.minimum.build.name}
                    </span>{" "}
                    at ${modelResults.minimum.build.priceUSD.toLocaleString()}.
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 stagger-children">
                {modelResults.cards.map(({ result, fit }, i) => (
                  <BuildCard
                    key={result.build.id}
                    result={result}
                    budgetUsd={budget}
                    isTopPick={i === 0}
                    focus={{ modelName: selectedModel.name, fit }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-baseline justify-between mb-5">
              <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
                {valueResults.length} build{valueResults.length !== 1 ? "s" : ""} under $
                {budget.toLocaleString()}
              </h2>
              <span className="text-sm text-[var(--muted)]">Best value first</span>
            </div>

            {valueResults.length === 0 ? (
              <div className="card rounded-2xl p-8 text-center text-[var(--muted)]">
                Nothing real fits this budget yet. Bump it up. Usable local setups
                start around $1,000.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 stagger-children">
                {valueResults.map((result, i) => (
                  <BuildCard
                    key={result.build.id}
                    result={result}
                    budgetUsd={budget}
                    isTopPick={i === 0}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Rent instead */}
        <div className="mt-12 border-t border-[var(--rule)] pt-8">
          <h2 className="text-xl font-semibold text-[var(--foreground)] tracking-tight">
            Or rent instead
          </h2>
          <p className="mt-2 text-[var(--muted)] leading-relaxed max-w-2xl">
            Not sure you&apos;ll run it enough to justify the box? Rent the same
            GPUs by the hour and only pay while you generate.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
            {CLOUD_OPTIONS.map((opt) => (
              <a
                key={opt.name}
                href={opt.url}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                className="card rounded-xl p-4 block group"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--foreground)]">
                    {opt.name}
                  </span>
                  <svg
                    className="w-3.5 h-3.5 text-[var(--muted-2)] group-hover:text-[var(--foreground)] transition-colors"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </div>
                <p className="text-sm text-[var(--muted)] mt-1.5 leading-relaxed">
                  {opt.blurb}
                </p>
              </a>
            ))}
          </div>
        </div>

        <p className="mt-10 text-xs text-[var(--muted-2)] leading-relaxed">
          Prices and performance are estimates and change with the market. Some
          links are affiliate links; buying through them supports the tool at no
          extra cost to you. Token per second figures are approximations derived
          from memory bandwidth, not benchmarks.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}
