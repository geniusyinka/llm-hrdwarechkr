import { SpeedTier } from "./types";

// Format memory in GB with appropriate precision
export function formatMemory(gb: number): string {
  if (gb < 1) {
    return `${Math.round(gb * 1024)}MB`;
  }
  if (gb < 10) {
    return `${gb.toFixed(1)}GB`;
  }
  return `${Math.round(gb)}GB`;
}

// Format tokens per second
export function formatSpeed(tps: number): string {
  if (tps >= 100) {
    return `${Math.round(tps)} t/s`;
  }
  return `${tps.toFixed(1)} t/s`;
}

// Get speed tier display info
export function getSpeedTierInfo(tier: SpeedTier): {
  label: string;
  color: string;
  bgColor: string;
} {
  switch (tier) {
    case "fast":
      return {
        label: "Fast",
        color: "text-emerald-400",
        bgColor: "bg-emerald-500/10",
      };
    case "good":
      return {
        label: "Good",
        color: "text-cyan-400",
        bgColor: "bg-cyan-500/10",
      };
    case "slow":
      return {
        label: "Slow",
        color: "text-amber-400",
        bgColor: "bg-amber-500/10",
      };
    case "very-slow":
      return {
        label: "Very Slow",
        color: "text-rose-400",
        bgColor: "bg-rose-500/10",
      };
  }
}

// Get family badge color (dark theme optimized)
export function getFamilyColor(family: string): {
  color: string;
  bgColor: string;
} {
  const colors: Record<string, { color: string; bgColor: string }> = {
    Qwen: { color: "text-violet-400", bgColor: "bg-violet-500/15" },
    Llama: { color: "text-blue-400", bgColor: "bg-blue-500/15" },
    Mistral: { color: "text-orange-400", bgColor: "bg-orange-500/15" },
    DeepSeek: { color: "text-cyan-400", bgColor: "bg-cyan-500/15" },
    Gemma: { color: "text-pink-400", bgColor: "bg-pink-500/15" },
    Phi: { color: "text-indigo-400", bgColor: "bg-indigo-500/15" },
    Cohere: { color: "text-teal-400", bgColor: "bg-teal-500/15" },
    Yi: { color: "text-amber-400", bgColor: "bg-amber-500/15" },
    StarCoder: { color: "text-emerald-400", bgColor: "bg-emerald-500/15" },
    MiniMax: { color: "text-rose-400", bgColor: "bg-rose-500/15" },
    InternLM: { color: "text-sky-400", bgColor: "bg-sky-500/15" },
    Nous: { color: "text-purple-400", bgColor: "bg-purple-500/15" },
    OpenHermes: { color: "text-fuchsia-400", bgColor: "bg-fuchsia-500/15" },
    Dolphin: { color: "text-blue-400", bgColor: "bg-blue-500/15" },
    WizardLM: { color: "text-violet-400", bgColor: "bg-violet-500/15" },
    Solar: { color: "text-yellow-400", bgColor: "bg-yellow-500/15" },
    Orca: { color: "text-slate-400", bgColor: "bg-slate-500/15" },
    Intel: { color: "text-blue-400", bgColor: "bg-blue-500/15" },
    Vicuna: { color: "text-lime-400", bgColor: "bg-lime-500/15" },
    OpenChat: { color: "text-green-400", bgColor: "bg-green-500/15" },
    Zephyr: { color: "text-cyan-400", bgColor: "bg-cyan-500/15" },
    StableLM: { color: "text-orange-400", bgColor: "bg-orange-500/15" },
    GLM: { color: "text-red-400", bgColor: "bg-red-500/15" },
    LLaVA: { color: "text-pink-400", bgColor: "bg-pink-500/15" },
    Kimi: { color: "text-blue-400", bgColor: "bg-blue-500/15" },
    Baichuan: { color: "text-red-400", bgColor: "bg-red-500/15" },
    Marco: { color: "text-indigo-400", bgColor: "bg-indigo-500/15" },
    Skywork: { color: "text-sky-400", bgColor: "bg-sky-500/15" },
    EXAONE: { color: "text-violet-400", bgColor: "bg-violet-500/15" },
    Sailor: { color: "text-cyan-400", bgColor: "bg-cyan-500/15" },
    Falcon: { color: "text-amber-400", bgColor: "bg-amber-500/15" },
    Granite: { color: "text-stone-400", bgColor: "bg-stone-500/15" },
    OLMo: { color: "text-green-400", bgColor: "bg-green-500/15" },
    SmolLM: { color: "text-lime-400", bgColor: "bg-lime-500/15" },
    Athene: { color: "text-purple-400", bgColor: "bg-purple-500/15" },
    Tulu: { color: "text-teal-400", bgColor: "bg-teal-500/15" },
  };

  return colors[family] || { color: "text-zinc-400", bgColor: "bg-zinc-500/15" };
}

// Get capability badge color (dark theme optimized)
export function getCapabilityColor(capability: string): {
  color: string;
  bgColor: string;
} {
  const colors: Record<string, { color: string; bgColor: string }> = {
    coding: { color: "text-cyan-400", bgColor: "bg-cyan-500/10" },
    reasoning: { color: "text-violet-400", bgColor: "bg-violet-500/10" },
    general: { color: "text-zinc-400", bgColor: "bg-zinc-500/10" },
    math: { color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
    creative: { color: "text-pink-400", bgColor: "bg-pink-500/10" },
  };

  return colors[capability] || { color: "text-zinc-400", bgColor: "bg-zinc-500/10" };
}

// Capitalize first letter
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
