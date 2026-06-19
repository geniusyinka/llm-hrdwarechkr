import { SpeedTier } from "./types";

const NEUTRAL = { color: "text-[var(--foreground)]", bgColor: "bg-transparent" };
const ACCENT = { color: "text-[var(--accent)]", bgColor: "bg-transparent" };
const MUTED = { color: "text-[var(--muted)]", bgColor: "bg-transparent" };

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

// Format a parameter count (stored in billions). Trillion-scale models read
// as "1.6T" rather than "1600B".
export function formatParams(billions: number): string {
  if (billions >= 1000) {
    const t = billions / 1000;
    return `${Number.isInteger(t) ? t : t.toFixed(1)}T`;
  }
  return `${billions}B`;
}

// Format tokens per second
export function formatSpeed(tps: number): string {
  if (tps >= 100) {
    return `${Math.round(tps)} t/s`;
  }
  return `${tps.toFixed(1)} t/s`;
}

// Speed tier display info — editorial: typographic, single accent for fast.
export function getSpeedTierInfo(tier: SpeedTier): {
  label: string;
  color: string;
  bgColor: string;
} {
  switch (tier) {
    case "fast":
      return { label: "Fast", ...ACCENT };
    case "good":
      return { label: "Good", ...NEUTRAL };
    case "slow":
      return { label: "Slow", ...MUTED };
    case "very-slow":
      return { label: "Very Slow", ...MUTED };
  }
}

// Family — all neutral. Differentiation belongs to typography, not color.
export function getFamilyColor(_family: string): {
  color: string;
  bgColor: string;
} {
  return MUTED;
}

// Capability — all neutral.
export function getCapabilityColor(_capability: string): {
  color: string;
  bgColor: string;
} {
  return MUTED;
}

// Capitalize first letter
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Copy text to clipboard, with a fallback for non-secure contexts
// where navigator.clipboard is unavailable.
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard && typeof window !== "undefined" && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to legacy path
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}
