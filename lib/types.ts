export interface HardwarePreset {
  id: string;
  name: string;
  brand: "Apple" | "NVIDIA";
  memoryGB: number;
  memoryBandwidthGBs: number;
  type: "unified" | "dedicated";
}

export interface Quantization {
  name: string;
  bits: number;
  memoryGB: number;
  quality: "low" | "medium" | "high" | "very-high";
}

export interface ModelEntry {
  id: string;
  name: string;
  family: string;
  parametersBillions: number;
  quantizations: Quantization[];
  capabilities: string[];
  ollamaName: string;
}

export interface CompatibleModel {
  model: ModelEntry;
  bestQuantization: Quantization;
  memoryUsageGB: number;
  memoryUsagePercent: number;
  estimatedTokensPerSecond: number;
  speedTier: SpeedTier;
  fitScore: number;
}

export type SpeedTier = "fast" | "good" | "slow" | "very-slow";

export type SortStrategy = "best-fit" | "largest" | "fastest";

export type Capability = "coding" | "reasoning" | "general" | "math" | "creative";

// ----- Budget → Build -----

export type BuildCategory =
  | "apple"
  | "nvidia-single"
  | "nvidia-multi"
  | "dgx";

export interface AffiliateLink {
  vendor: string;
  url: string;
}

export interface Build {
  id: string;
  name: string;
  brand: "Apple" | "NVIDIA";
  category: BuildCategory;
  priceUSD: number;
  memoryGB: number;
  memoryBandwidthGBs: number;
  type: "unified" | "dedicated";
  powerWatts: number;
  blurb: string;
  affiliate: AffiliateLink;
}

// Honest "is it worth it vs cloud" math for a build.
export interface BuildEconomics {
  flagshipTps: number; // tok/s of the best model that fits, at this bandwidth
  tokensPerMonth247: number; // tokens if generating 24/7
  cloudValuePerMonth: number; // $ value of those tokens at a cloud rate
  electricityPerMonth: number; // $ to run it (realistic daily use)
  breakEvenYears: number | null; // vs a flat monthly cloud subscription; null = never
  verdict: "worth-it" | "marginal" | "cloud-wins";
}

// ----- Model → Hardware (reverse lookup) -----

export interface ModelOnBuild {
  build: Build;
  // How the chosen model fits and performs on this build.
  fit: CompatibleModel;
}

export interface ModelHardwareReport {
  model: ModelEntry;
  runnable: ModelOnBuild[]; // builds that can run it, cheapest first
  minimum: ModelOnBuild | null; // cheapest box that runs it at all
  recommended: ModelOnBuild | null; // cheapest box that runs it well
  fastest: ModelOnBuild | null; // highest tok/s box
}

export interface BuildResult {
  build: Build;
  // What it runs
  modelCount: number;
  largestModel: ModelEntry | null;
  largestModelParams: number;
  flagship: CompatibleModel | null; // best high-quality model it can run well
  headroomLabel: string;
  economics: BuildEconomics;
  valueScore: number; // for ranking within a budget
}
