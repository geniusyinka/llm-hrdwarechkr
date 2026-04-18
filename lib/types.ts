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
