import {
  Build,
  BuildResult,
  BuildEconomics,
  CompatibleModel,
  HardwarePreset,
  ModelEntry,
  ModelOnBuild,
  ModelHardwareReport,
  SortStrategy,
} from "./types";
import { getCompatibleModels, sortModels } from "./calculations";

// ----- Tunable assumptions (edit as the market moves) -----

// Blended $/1M tokens for a strong open model via a cloud API (GLM/Qwen-class).
export const CLOUD_TOKEN_RATE_PER_M = 2.0;
// A flat "heavy use" cloud subscription that effectively covers a power user.
export const CLOUD_FLAT_SUB_PER_MONTH = 200;
// US-ish residential electricity.
export const ELECTRICITY_PER_KWH = 0.18;
// People don't actually run inference 24/7 — realistic personal duty cycle.
export const REALISTIC_HOURS_PER_DAY = 4;

const HOURS_PER_MONTH_247 = 24 * 30;
const SECONDS_PER_HOUR = 3600;

// Treat a build as a hardware profile for the existing compatibility engine.
function buildAsHardware(build: Build): HardwarePreset {
  return {
    id: build.id,
    name: build.name,
    brand: build.brand,
    memoryGB: build.memoryGB,
    memoryBandwidthGBs: build.memoryBandwidthGBs,
    type: build.type,
  };
}

// "Flagship" = the largest model it can run at usable speed and good quality.
function pickFlagship(compatible: CompatibleModel[]): CompatibleModel | null {
  if (compatible.length === 0) return null;

  const usableHighQuality = compatible.filter(
    (c) =>
      c.estimatedTokensPerSecond >= 10 &&
      (c.bestQuantization.quality === "high" ||
        c.bestQuantization.quality === "very-high")
  );
  const pool = usableHighQuality.length > 0
    ? usableHighQuality
    : compatible.filter((c) => c.estimatedTokensPerSecond >= 10);
  const candidates = pool.length > 0 ? pool : compatible;

  return candidates.reduce((best, c) =>
    c.model.parametersBillions > best.model.parametersBillions ? c : best
  );
}

function describeHeadroom(params: number): string {
  if (params >= 200) return "Runs frontier-scale 200B+ models";
  if (params >= 100) return "Runs 100B+ models";
  if (params >= 60) return "Runs 70B-class models";
  if (params >= 27) return "Runs 30B-class models";
  if (params >= 12) return "Runs 14B-class models";
  if (params >= 6) return "Runs 7B–8B models";
  return "Runs small models only";
}

export function computeEconomics(
  build: Build,
  flagship: CompatibleModel | null
): BuildEconomics {
  const flagshipTps = flagship?.estimatedTokensPerSecond ?? 0;

  // banteg's framing: best-case value of tokens you could generate flat-out.
  const tokensPerMonth247 = flagshipTps * SECONDS_PER_HOUR * HOURS_PER_MONTH_247;
  const cloudValuePerMonth =
    (tokensPerMonth247 / 1_000_000) * CLOUD_TOKEN_RATE_PER_M;

  const electricityPerMonth =
    (build.powerWatts / 1000) *
    REALISTIC_HOURS_PER_DAY *
    30 *
    ELECTRICITY_PER_KWH;

  // Break-even vs paying a flat cloud sub instead.
  const monthlySavings = CLOUD_FLAT_SUB_PER_MONTH - electricityPerMonth;
  const breakEvenYears =
    monthlySavings > 0 ? build.priceUSD / monthlySavings / 12 : null;

  const ratio = cloudValuePerMonth / CLOUD_FLAT_SUB_PER_MONTH;
  const verdict: BuildEconomics["verdict"] =
    ratio >= 3 ? "worth-it" : ratio >= 1 ? "marginal" : "cloud-wins";

  return {
    flagshipTps,
    tokensPerMonth247,
    cloudValuePerMonth,
    electricityPerMonth,
    breakEvenYears,
    verdict,
  };
}

function valueScore(
  largestParams: number,
  flagshipTps: number,
  memoryGB: number
): number {
  // Reward capability ceiling, but weight usable speed heavily so a cluster
  // that "fits" a 700B model at 2 tok/s does not outrank a box that runs
  // 70B at 12 tok/s. Cap capability so giant-but-crawling rigs don't dominate.
  const capability = Math.min(largestParams, 235);
  const usability = Math.min(flagshipTps, 60);
  return capability * 0.5 + usability * 2 + memoryGB * 0.15;
}

export function evaluateBuild(build: Build, models: ModelEntry[]): BuildResult {
  const hardware = buildAsHardware(build);
  const compatible = getCompatibleModels(hardware, models);

  const largest = compatible.reduce<CompatibleModel | null>((best, c) => {
    if (!best) return c;
    return c.model.parametersBillions > best.model.parametersBillions ? c : best;
  }, null);

  const flagship = pickFlagship(compatible);
  const largestParams = largest?.model.parametersBillions ?? 0;
  const economics = computeEconomics(build, flagship);

  return {
    build,
    modelCount: compatible.length,
    largestModel: largest?.model ?? null,
    largestModelParams: largestParams,
    flagship,
    headroomLabel: describeHeadroom(largestParams),
    economics,
    valueScore: valueScore(largestParams, economics.flagshipTps, build.memoryGB),
  };
}

export function getBuildById(builds: Build[], id: string): Build | null {
  return builds.find((b) => b.id === id) ?? null;
}

// Full list of models a build can run, with per-model speed/quant — for the
// expandable "what it runs" view.
export function getModelsForBuild(
  build: Build,
  models: ModelEntry[],
  sort: SortStrategy = "largest"
): CompatibleModel[] {
  const compatible = getCompatibleModels(buildAsHardware(build), models);
  return sortModels(compatible, sort);
}

// Reverse lookup: given a model, which builds run it, and how well?
export function getHardwareForModel(
  model: ModelEntry,
  builds: Build[]
): ModelHardwareReport {
  const runnable: ModelOnBuild[] = [];

  for (const build of builds) {
    const compat = getCompatibleModels(buildAsHardware(build), [model]);
    if (compat.length > 0) {
      runnable.push({ build, fit: compat[0] });
    }
  }

  // Cheapest first — so the first match of any filter is the cheapest match.
  runnable.sort((a, b) => a.build.priceUSD - b.build.priceUSD);

  const minimum = runnable[0] ?? null;

  const runsWell = runnable.filter(
    (r) =>
      r.fit.estimatedTokensPerSecond >= 15 &&
      (r.fit.bestQuantization.quality === "high" ||
        r.fit.bestQuantization.quality === "very-high")
  );
  const runsOk = runnable.filter((r) => r.fit.estimatedTokensPerSecond >= 10);
  const recommended = runsWell[0] ?? runsOk[0] ?? minimum;

  const fastest =
    runnable.length > 0
      ? runnable.reduce((best, r) =>
          r.fit.estimatedTokensPerSecond > best.fit.estimatedTokensPerSecond
            ? r
            : best
        )
      : null;

  return { model, runnable, minimum, recommended, fastest };
}

// Rank the builds that fit a budget, best value first.
export function getBuildsForBudget(
  budgetUSD: number,
  builds: Build[],
  models: ModelEntry[]
): BuildResult[] {
  return builds
    .filter((b) => b.priceUSD <= budgetUSD)
    .map((b) => evaluateBuild(b, models))
    .sort((a, b) => b.valueScore - a.valueScore);
}
