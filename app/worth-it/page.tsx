"use client";

import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { evaluateBuild } from "@/lib/builds";
import {
  computeWorthIt,
  formatTokens,
  DEFAULTS,
  HARDWARE_LIFESPAN_YEARS,
  WorthItVerdict,
} from "@/lib/worthit";
import { Build, ModelEntry } from "@/lib/types";
import buildsData from "@/data/builds.json";
import modelsData from "@/data/models.json";

const builds = buildsData.builds as Build[];
const models = modelsData.models as ModelEntry[];

// Precompute price/power and a sensible default tok/s for each build.
const BUILD_OPTIONS = builds.map((b) => ({
  id: b.id,
  name: b.name,
  priceUSD: b.priceUSD,
  powerWatts: b.powerWatts,
  tps: Math.max(1, Math.round(evaluateBuild(b, models).economics.flagshipTps)),
}));

const DEFAULT_BUILD = BUILD_OPTIONS.find((b) => b.id === "rtx-5090-build") ?? BUILD_OPTIONS[0];

const VERDICT_COLOR: Record<WorthItVerdict, string> = {
  "worth-it": "text-[var(--accent)]",
  marginal: "text-[var(--foreground)]",
  "cloud-wins": "text-[var(--muted)]",
};

interface State {
  buildId: string; // or "custom"
  hardwarePriceUSD: number;
  tps: number;
  powerWatts: number;
  hoursPerDay: number;
  electricityPerKwh: number;
  cloudRatePerM: number;
  cloudSubPerMonth: number;
}

const INITIAL: State = {
  buildId: DEFAULT_BUILD.id,
  hardwarePriceUSD: DEFAULT_BUILD.priceUSD,
  tps: DEFAULT_BUILD.tps,
  powerWatts: DEFAULT_BUILD.powerWatts,
  hoursPerDay: DEFAULTS.hoursPerDay,
  electricityPerKwh: DEFAULTS.electricityPerKwh,
  cloudRatePerM: DEFAULTS.cloudRatePerM,
  cloudSubPerMonth: DEFAULTS.cloudSubPerMonth,
};

// banteg's viral example.
const BANTEG: State = {
  buildId: "custom",
  hardwarePriceUSD: 20000,
  tps: 20,
  powerWatts: 700,
  hoursPerDay: 24,
  electricityPerKwh: 0.18,
  cloudRatePerM: 4.4,
  cloudSubPerMonth: 200,
};

export default function WorthItPage() {
  const [s, setS] = useState<State>(INITIAL);

  const result = useMemo(
    () =>
      computeWorthIt({
        hardwarePriceUSD: s.hardwarePriceUSD,
        tps: s.tps,
        powerWatts: s.powerWatts,
        hoursPerDay: s.hoursPerDay,
        electricityPerKwh: s.electricityPerKwh,
        cloudRatePerM: s.cloudRatePerM,
        cloudSubPerMonth: s.cloudSubPerMonth,
      }),
    [s]
  );

  function selectBuild(id: string) {
    if (id === "custom") {
      setS((p) => ({ ...p, buildId: "custom" }));
      return;
    }
    const b = BUILD_OPTIONS.find((o) => o.id === id);
    if (!b) return;
    setS((p) => ({
      ...p,
      buildId: id,
      hardwarePriceUSD: b.priceUSD,
      powerWatts: b.powerWatts,
      tps: b.tps,
    }));
  }

  // Editing a hardware field detaches from the preset selection.
  function setHardware(field: "hardwarePriceUSD" | "tps" | "powerWatts", value: number) {
    setS((p) => ({ ...p, buildId: "custom", [field]: value }));
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
            Is local AI worth it?
          </h1>
          <p className="mt-3 text-[var(--muted)] text-lg leading-relaxed max-w-2xl">
            The honest math on buying hardware vs. paying for the cloud. Plug in
            what you&apos;d actually run. Most rigs take years to pay off, and
            some never do.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Inputs */}
          <div className="stat-card rounded-2xl p-6 space-y-5">
            <div>
              <Label>Hardware</Label>
              <select
                value={s.buildId}
                onChange={(e) => selectBuild(e.target.value)}
                className="w-full input-dark rounded-lg px-3 py-2.5 text-sm cursor-pointer"
              >
                {BUILD_OPTIONS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} · ${b.priceUSD.toLocaleString()}
                  </option>
                ))}
                <option value="custom">Custom…</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberField
                label="Price"
                prefix="$"
                value={s.hardwarePriceUSD}
                onChange={(v) => setHardware("hardwarePriceUSD", v)}
              />
              <NumberField
                label="Speed"
                suffix="t/s"
                value={s.tps}
                onChange={(v) => setHardware("tps", v)}
              />
              <NumberField
                label="Power"
                suffix="W"
                value={s.powerWatts}
                onChange={(v) => setHardware("powerWatts", v)}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between">
                <Label>Hours of use per day</Label>
                <span className="text-sm font-mono text-[var(--foreground)]">
                  {s.hoursPerDay}h
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={24}
                step={1}
                value={s.hoursPerDay}
                onChange={(e) => setS((p) => ({ ...p, hoursPerDay: Number(e.target.value) }))}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[var(--muted-2)] mt-1">
                <span>casual (1h)</span>
                <span>24/7</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <NumberField
                label="Cloud rate"
                prefix="$"
                suffix="/M"
                step={0.1}
                value={s.cloudRatePerM}
                onChange={(v) => setS((p) => ({ ...p, cloudRatePerM: v }))}
              />
              <NumberField
                label="Electricity"
                prefix="$"
                suffix="/kWh"
                step={0.01}
                value={s.electricityPerKwh}
                onChange={(v) => setS((p) => ({ ...p, electricityPerKwh: v }))}
              />
              <NumberField
                label="Cloud plan"
                prefix="$"
                suffix="/mo"
                value={s.cloudSubPerMonth}
                onChange={(v) => setS((p) => ({ ...p, cloudSubPerMonth: v }))}
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setS(BANTEG)}
                className="pill rounded-lg px-3 py-1.5 text-xs"
              >
                Load banteg&apos;s $20k, 24/7 example
              </button>
              <button
                type="button"
                onClick={() => setS(INITIAL)}
                className="pill rounded-lg px-3 py-1.5 text-xs"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-4">
            <div className="card rounded-2xl p-6">
              <div className="text-xs uppercase tracking-wider text-[var(--muted-2)] mb-1">
                Verdict
              </div>
              <div className={`text-2xl font-bold tracking-tight ${VERDICT_COLOR[result.verdict]}`}>
                {result.headline}
              </div>

              {result.diesBeforeBreakEven && (
                <p className="mt-3 text-sm text-[var(--muted)] leading-relaxed border-l-2 border-[var(--accent)] pl-3">
                  At this usage it likely never pays off. Consumer hardware tends
                  to wear out within ~{HARDWARE_LIFESPAN_YEARS} years, before it
                  ever breaks even.
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Stat label="Tokens / month" value={formatTokens(result.tokensPerMonth)} />
              <Stat label="Cloud value / mo" value={`$${Math.round(result.cloudValuePerMonth).toLocaleString()}`} />
              <Stat label="Electricity / mo" value={`$${Math.round(result.electricityPerMonth).toLocaleString()}`} />
              <Stat
                label="Years to break even"
                value={
                  result.breakEvenYearsVsTokens === null
                    ? "never"
                    : `${result.breakEvenYearsVsTokens.toFixed(1)} yr`
                }
              />
            </div>

            <div className="card rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wider text-[var(--muted-2)] mb-2">
                The math, in one line
              </div>
              <p className="text-sm text-[var(--foreground)] leading-relaxed font-mono">
                {result.banteg}
              </p>
              <p className="text-xs text-[var(--muted)] mt-3 leading-relaxed">
                Or vs a flat ${s.cloudSubPerMonth}/mo plan you&apos;d pay anyway:
                you break even in{" "}
                {result.breakEvenYearsVsSub === null
                  ? "never"
                  : `${result.breakEvenYearsVsSub.toFixed(1)} years`}
                .
              </p>
            </div>
          </div>
        </div>

        <p className="mt-10 text-xs text-[var(--muted-2)] leading-relaxed">
          Estimates only. &quot;Cloud value&quot; is what the tokens you generate
          would cost at the metered token rate; it assumes you&apos;d actually use them
          all. Local hardware can still be the right call for privacy, control, and
          offline use even when the math says cloud.
        </p>
      </main>

      <SiteFooter />
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-[var(--muted)] mb-2">{children}</label>
  );
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-[var(--muted-2)] mb-1">
        {label}
      </div>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)]">
            {prefix}
          </span>
        )}
        <input
          type="number"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
          className={`w-full input-dark rounded-lg py-2 text-sm tabular-nums ${
            prefix ? "pl-6" : "pl-2.5"
          } ${suffix ? "pr-9" : "pr-2.5"}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[var(--muted-2)]">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card rounded-xl p-4">
      <div className="text-[11px] uppercase tracking-wider text-[var(--muted-2)] mb-1">
        {label}
      </div>
      <div className="text-xl font-bold text-[var(--foreground)] tabular-nums">{value}</div>
    </div>
  );
}
