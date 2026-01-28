import {
  HardwarePreset,
  ModelEntry,
  CompatibleModel,
  Quantization,
  SpeedTier,
  SortStrategy,
} from "./types";

// Get bits from quantization name (Q4_K_M -> 4)
export function getBitsFromQuantName(quantName: string): number {
  const match = quantName.match(/Q(\d+)/i);
  if (match) {
    return parseInt(match[1], 10);
  }
  if (quantName.toUpperCase() === "FP16") {
    return 16;
  }
  if (quantName.toUpperCase() === "FP32") {
    return 32;
  }
  return 4; // default fallback
}

// Estimate tokens per second based on hardware bandwidth
// Formula: bandwidth / (parameters * bits / 8) gives theoretical max
// We apply a 0.6 efficiency factor for real-world performance
export function estimateTokensPerSecond(
  parametersBillions: number,
  memoryBandwidthGBs: number,
  quantizationBits: number
): number {
  const bytesPerParameter = quantizationBits / 8;
  const modelSizeGB = parametersBillions * bytesPerParameter;
  const efficiencyFactor = 0.6; // Real-world efficiency
  const tokensPerSecond = (memoryBandwidthGBs / modelSizeGB) * efficiencyFactor;
  return Math.round(tokensPerSecond * 10) / 10;
}

// Determine speed tier based on tokens per second
export function getSpeedTier(tokensPerSecond: number): SpeedTier {
  if (tokensPerSecond >= 30) return "fast";
  if (tokensPerSecond >= 15) return "good";
  if (tokensPerSecond >= 5) return "slow";
  return "very-slow";
}

// Calculate "fit score" for sorting by best fit
// Higher score = better fit (balances size, speed, and quality)
export function calculateFitScore(
  memoryUsagePercent: number,
  tokensPerSecond: number,
  qualityScore: number
): number {
  // Penalize if using too little memory (wasted potential)
  // Penalize if using too much memory (no headroom)
  // Sweet spot is 60-85% usage
  let memoryScore: number;
  if (memoryUsagePercent < 40) {
    memoryScore = memoryUsagePercent * 1.5; // Encourage using more
  } else if (memoryUsagePercent <= 85) {
    memoryScore = 100 - Math.abs(memoryUsagePercent - 72.5) * 0.5; // Sweet spot
  } else {
    memoryScore = 100 - (memoryUsagePercent - 85) * 2; // Penalize high usage
  }

  // Speed score (normalized to 0-100, with bonus for fast models)
  // Models with 30+ t/s get full score, scales down from there
  // Extra bonus for very fast models (>50 t/s)
  let speedScore = Math.min(100, tokensPerSecond * 3.3);
  if (tokensPerSecond >= 50) {
    speedScore += 15; // Bonus for very fast
  } else if (tokensPerSecond >= 30) {
    speedScore += 8; // Bonus for fast
  }

  // Quality score (0-100 based on quantization)
  const qualityPoints = qualityScore * 25; // 25, 50, 75, or 100

  // Weighted combination - speed now has higher weight
  return memoryScore * 0.3 + speedScore * 0.45 + qualityPoints * 0.25;
}

// Get quality score from quantization quality string
function getQualityScore(quality: string): number {
  switch (quality) {
    case "very-high":
      return 4;
    case "high":
      return 3;
    case "medium":
      return 2;
    case "low":
      return 1;
    default:
      return 2;
  }
}

// Find the best quantization that fits in available memory
function findBestQuantization(
  quantizations: Quantization[],
  availableMemoryGB: number,
  minHeadroomPercent: number = 10
): Quantization | null {
  const usableMemory = availableMemoryGB * (1 - minHeadroomPercent / 100);

  // Sort by quality (highest first), then by memory (highest first within same quality)
  const sorted = [...quantizations].sort((a, b) => {
    const qualityDiff = getQualityScore(b.quality) - getQualityScore(a.quality);
    if (qualityDiff !== 0) return qualityDiff;
    return b.memoryGB - a.memoryGB; // Prefer larger (higher quality) if same tier
  });

  // Find the best one that fits
  for (const quant of sorted) {
    if (quant.memoryGB <= usableMemory) {
      return quant;
    }
  }

  return null;
}

// Find all compatible models for given hardware
export function getCompatibleModels(
  hardware: HardwarePreset,
  models: ModelEntry[],
  options: {
    minHeadroomPercent?: number;
    capabilityFilter?: string[];
  } = {}
): CompatibleModel[] {
  const { minHeadroomPercent = 10, capabilityFilter = [] } = options;
  const results: CompatibleModel[] = [];

  for (const model of models) {
    // Filter by capabilities if specified
    if (capabilityFilter.length > 0) {
      const hasCapability = capabilityFilter.some((cap) =>
        model.capabilities.includes(cap)
      );
      if (!hasCapability) continue;
    }

    // Find best quantization that fits
    const bestQuant = findBestQuantization(
      model.quantizations,
      hardware.memoryGB,
      minHeadroomPercent
    );

    if (!bestQuant) continue; // Model doesn't fit

    const memoryUsagePercent = (bestQuant.memoryGB / hardware.memoryGB) * 100;
    const tokensPerSecond = estimateTokensPerSecond(
      model.parametersBillions,
      hardware.memoryBandwidthGBs,
      bestQuant.bits
    );
    const speedTier = getSpeedTier(tokensPerSecond);
    const fitScore = calculateFitScore(
      memoryUsagePercent,
      tokensPerSecond,
      getQualityScore(bestQuant.quality)
    );

    results.push({
      model,
      bestQuantization: bestQuant,
      memoryUsageGB: bestQuant.memoryGB,
      memoryUsagePercent,
      estimatedTokensPerSecond: tokensPerSecond,
      speedTier,
      fitScore,
    });
  }

  return results;
}

// Sort models by strategy
export function sortModels(
  models: CompatibleModel[],
  strategy: SortStrategy
): CompatibleModel[] {
  const sorted = [...models];

  switch (strategy) {
    case "best-fit":
      sorted.sort((a, b) => b.fitScore - a.fitScore);
      break;
    case "largest":
      sorted.sort(
        (a, b) => b.model.parametersBillions - a.model.parametersBillions
      );
      break;
    case "fastest":
      sorted.sort(
        (a, b) => b.estimatedTokensPerSecond - a.estimatedTokensPerSecond
      );
      break;
  }

  return sorted;
}
