import hardwareData from "@/data/hardware.json";
import modelsData from "@/data/models.json";
import { getCompatibleModels, sortModels } from "@/lib/calculations";
import { CompatibleModel, HardwarePreset, ModelEntry } from "@/lib/types";
import { randomUUID } from "node:crypto";
import {
  RecommendationConstraint,
  RecommendationRecord,
  ScenarioInputs,
  ScenarioRecord,
} from "./types";

const hardwarePresets = hardwareData.hardware as HardwarePreset[];
const modelEntries = modelsData.models as ModelEntry[];
const CLOUD_PRICE_PER_MILLION_TOKENS = 5;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function monthlyTokens(inputs: ScenarioInputs): number {
  const tokensPerRequest = inputs.avgPromptTokens + inputs.avgCompletionTokens;
  return inputs.dailyRequests * tokensPerRequest * 30;
}

function cloudMonthlyCost(inputs: ScenarioInputs): number {
  const total = monthlyTokens(inputs);
  return round2((total / 1_000_000) * CLOUD_PRICE_PER_MILLION_TOKENS);
}

function estimatePowerDrawWatts(hardware: HardwarePreset): number {
  if (hardware.brand === "Apple") {
    return Math.max(45, Math.round(35 + hardware.memoryBandwidthGBs * 0.08));
  }
  return Math.max(160, Math.round(90 + hardware.memoryBandwidthGBs * 0.22));
}

function defaultHardwarePurchaseCost(hardware: HardwarePreset): number {
  if (hardware.brand === "Apple") {
    return Math.round(500 + hardware.memoryGB * 20 + hardware.memoryBandwidthGBs * 2.1);
  }
  return Math.round(400 + hardware.memoryGB * 35 + hardware.memoryBandwidthGBs * 1.6);
}

function localMonthlyCost(
  inputs: ScenarioInputs,
  hardware: HardwarePreset,
  instances: number
): number {
  const electricityRate = inputs.electricityRateUsdPerKwh ?? 0.16;
  const powerWatts = estimatePowerDrawWatts(hardware);
  const utilizationFactor = 0.55;
  const monthlyKwh = (powerWatts * 24 * 30 * utilizationFactor * instances) / 1000;
  const electricityCost = monthlyKwh * electricityRate;

  const includeAmortization = Boolean(inputs.includeHardwareAmortization);
  const amortization = includeAmortization
    ? ((inputs.hardwarePurchaseUsd ?? defaultHardwarePurchaseCost(hardware)) / 24) *
      instances
    : 0;

  return round2(electricityCost + amortization);
}

function estimateLatencyMs(tokensPerSecond: number, completionTokens: number): number {
  if (tokensPerSecond <= 0) return Number.POSITIVE_INFINITY;
  return round2((completionTokens / tokensPerSecond) * 1000);
}

function requiredTps(inputs: ScenarioInputs): number {
  const tokensPerRequest = inputs.avgPromptTokens + inputs.avgCompletionTokens;
  const avgRequestsPerSecond = inputs.dailyRequests / 86_400;
  const burstMultiplier = 2;
  return avgRequestsPerSecond * tokensPerRequest * burstMultiplier;
}

function filterModels(
  models: CompatibleModel[],
  constraints: RecommendationConstraint
): CompatibleModel[] {
  return models.filter((model) => {
    if (
      typeof constraints.minTps === "number" &&
      model.estimatedTokensPerSecond < constraints.minTps
    ) {
      return false;
    }

    if (
      typeof constraints.maxMemoryGb === "number" &&
      model.memoryUsageGB > constraints.maxMemoryGb
    ) {
      return false;
    }

    if (
      constraints.mustIncludeCapabilities &&
      constraints.mustIncludeCapabilities.length > 0
    ) {
      const hasAllCapabilities = constraints.mustIncludeCapabilities.every((cap) =>
        model.model.capabilities.includes(cap)
      );
      if (!hasAllCapabilities) return false;
    }

    return true;
  });
}

function buildExplanation(
  model: CompatibleModel,
  instances: number,
  latencyMs: number
): string {
  return [
    `${model.model.name} ${model.bestQuantization.name} fits in ${round2(
      model.memoryUsagePercent
    )}% of memory.`,
    `Estimated throughput is ${model.estimatedTokensPerSecond} t/s.`,
    `Estimated completion latency is ${latencyMs} ms.`,
    `Requires ${instances} instance(s) for the scenario burst target.`,
  ].join(" ");
}

export interface GeneratedRecommendation {
  rank: number;
  modelId: string;
  modelName: string;
  quantization: string;
  estimatedTps: number;
  estimatedLatencyMs: number;
  estimatedMonthlyCostLocalUsd: number;
  estimatedMonthlyCostCloudUsd: number;
  fitScore: number;
  explanation: string;
}

export function generateScenarioRecommendations(
  scenario: ScenarioRecord,
  constraints: RecommendationConstraint = {}
): GeneratedRecommendation[] {
  const selectedHardware = hardwarePresets.find(
    (preset) => preset.id === scenario.inputs.hardwareId
  );

  if (!selectedHardware) {
    throw new Error("Unknown hardwareId in scenario inputs.");
  }

  const compatible = getCompatibleModels(selectedHardware, modelEntries);
  const filtered = filterModels(compatible, constraints);
  const sorted = sortModels(filtered, "best-fit");
  const targetTps = requiredTps(scenario.inputs);
  const cloudCost = cloudMonthlyCost(scenario.inputs);

  return sorted.slice(0, 15).map((model, index) => {
    const instances = Math.max(1, Math.ceil(targetTps / model.estimatedTokensPerSecond));
    const latency = estimateLatencyMs(
      model.estimatedTokensPerSecond,
      scenario.inputs.avgCompletionTokens
    );

    return {
      rank: index + 1,
      modelId: model.model.id,
      modelName: model.model.name,
      quantization: model.bestQuantization.name,
      estimatedTps: model.estimatedTokensPerSecond,
      estimatedLatencyMs: latency,
      estimatedMonthlyCostLocalUsd: localMonthlyCost(
        scenario.inputs,
        selectedHardware,
        instances
      ),
      estimatedMonthlyCostCloudUsd: cloudCost,
      fitScore: round2(model.fitScore),
      explanation: buildExplanation(model, instances, latency),
    };
  });
}

export function toRecommendationRecord(
  scenarioId: string,
  recommendation: GeneratedRecommendation
): RecommendationRecord {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    scenarioId,
    rank: recommendation.rank,
    modelId: recommendation.modelId,
    modelName: recommendation.modelName,
    quantization: recommendation.quantization,
    estimatedTps: recommendation.estimatedTps,
    estimatedLatencyMs: recommendation.estimatedLatencyMs,
    estimatedMonthlyCostLocalUsd: recommendation.estimatedMonthlyCostLocalUsd,
    estimatedMonthlyCostCloudUsd: recommendation.estimatedMonthlyCostCloudUsd,
    fitScore: recommendation.fitScore,
    explanation: recommendation.explanation,
    createdAt: now,
  };
}
