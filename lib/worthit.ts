import {
  CLOUD_TOKEN_RATE_PER_M,
  CLOUD_FLAT_SUB_PER_MONTH,
  ELECTRICITY_PER_KWH,
  REALISTIC_HOURS_PER_DAY,
} from "./builds";

// Defaults re-exported so the UI and the math share one source of truth.
export const DEFAULTS = {
  hoursPerDay: REALISTIC_HOURS_PER_DAY,
  electricityPerKwh: ELECTRICITY_PER_KWH,
  cloudRatePerM: CLOUD_TOKEN_RATE_PER_M,
  cloudSubPerMonth: CLOUD_FLAT_SUB_PER_MONTH,
};

// Consumer hardware running flat-out tends to die in ~5 years (banteg's point:
// it can break even *after* it's already dead).
export const HARDWARE_LIFESPAN_YEARS = 5;

export interface WorthItInput {
  hardwarePriceUSD: number;
  tps: number;
  powerWatts: number;
  hoursPerDay: number;
  electricityPerKwh: number;
  cloudRatePerM: number;
  cloudSubPerMonth: number;
}

export type WorthItVerdict = "worth-it" | "marginal" | "cloud-wins";

export interface WorthItResult {
  tokensPerMonth: number;
  cloudValuePerMonth: number; // value of tokens you'd generate, at the cloud rate
  electricityPerMonth: number;
  netCloudPerMonth: number; // cloud value minus the cost to run the box
  breakEvenYearsVsTokens: number | null; // vs paying per-token for the same output
  breakEvenYearsVsSub: number | null; // vs a flat monthly plan you'd pay anyway
  diesBeforeBreakEven: boolean;
  verdict: WorthItVerdict;
  headline: string;
  banteg: string; // a tweet-sized summary of the math
}

const SECONDS_PER_HOUR = 3600;
const DAYS_PER_MONTH = 30;

export function formatTokens(n: number): string {
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return `${Math.round(n)}`;
}

function money(n: number): string {
  return `$${Math.round(n).toLocaleString()}`;
}

function years(n: number | null): string {
  if (n === null) return "never";
  if (n >= 100) return "100+ yr";
  return `${n.toFixed(1)} yr`;
}

export function computeWorthIt(input: WorthItInput): WorthItResult {
  const {
    hardwarePriceUSD,
    tps,
    powerWatts,
    hoursPerDay,
    electricityPerKwh,
    cloudRatePerM,
    cloudSubPerMonth,
  } = input;

  const tokensPerMonth =
    tps * SECONDS_PER_HOUR * hoursPerDay * DAYS_PER_MONTH;
  const cloudValuePerMonth = (tokensPerMonth / 1_000_000) * cloudRatePerM;
  const electricityPerMonth =
    (powerWatts / 1000) * hoursPerDay * DAYS_PER_MONTH * electricityPerKwh;
  const netCloudPerMonth = cloudValuePerMonth - electricityPerMonth;

  const breakEvenYearsVsTokens =
    netCloudPerMonth > 0 ? hardwarePriceUSD / netCloudPerMonth / 12 : null;

  const savingsVsSub = cloudSubPerMonth - electricityPerMonth;
  const breakEvenYearsVsSub =
    savingsVsSub > 0 ? hardwarePriceUSD / savingsVsSub / 12 : null;

  const diesBeforeBreakEven =
    breakEvenYearsVsTokens === null ||
    breakEvenYearsVsTokens > HARDWARE_LIFESPAN_YEARS;

  let verdict: WorthItVerdict;
  if (diesBeforeBreakEven) verdict = "cloud-wins";
  else if (breakEvenYearsVsTokens! <= 2) verdict = "worth-it";
  else verdict = "marginal";

  const headline =
    verdict === "worth-it"
      ? `Worth it — pays for itself in ${years(breakEvenYearsVsTokens)}`
      : verdict === "marginal"
        ? `Marginal — ${years(breakEvenYearsVsTokens)} to break even`
        : "The cloud wins";

  const usageLabel =
    hoursPerDay >= 24 ? "running 24/7" : `at ${hoursPerDay}h/day`;
  const banteg = `${money(hardwarePriceUSD)} for ${tps} t/s ${usageLabel} = ${formatTokens(
    tokensPerMonth
  )} tokens/mo = ${money(cloudValuePerMonth)} of cloud value. Break-even: ${years(
    breakEvenYearsVsTokens
  )}.`;

  return {
    tokensPerMonth,
    cloudValuePerMonth,
    electricityPerMonth,
    netCloudPerMonth,
    breakEvenYearsVsTokens,
    breakEvenYearsVsSub,
    diesBeforeBreakEven,
    verdict,
    headline,
    banteg,
  };
}
