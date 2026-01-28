"use client";

import { SortStrategy } from "@/lib/types";
import { capitalize } from "@/lib/utils";

const CAPABILITIES = ["coding", "reasoning", "general", "math", "creative"];

interface FilterBarProps {
  selectedCapabilities: string[];
  onCapabilityToggle: (capability: string) => void;
  sortStrategy: SortStrategy;
  onSortChange: (strategy: SortStrategy) => void;
  modelCount: number;
}

export function FilterBar({
  selectedCapabilities,
  onCapabilityToggle,
  sortStrategy,
  onSortChange,
  modelCount,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            selectedCapabilities.forEach((cap) => onCapabilityToggle(cap));
          }}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
            selectedCapabilities.length === 0
              ? "pill-active"
              : "pill hover:border-zinc-600"
          }`}
        >
          All
        </button>
        {CAPABILITIES.map((cap) => (
          <button
            key={cap}
            onClick={() => onCapabilityToggle(cap)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
              selectedCapabilities.includes(cap)
                ? "pill-active"
                : "pill hover:border-zinc-600"
            }`}
          >
            {capitalize(cap)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-zinc-500 tabular-nums">
          <span className="text-white font-semibold">{modelCount}</span> model{modelCount !== 1 ? "s" : ""}
        </span>
        <select
          value={sortStrategy}
          onChange={(e) => onSortChange(e.target.value as SortStrategy)}
          className="px-3 py-2 text-sm rounded-lg input-dark cursor-pointer"
        >
          <option value="best-fit">Best Fit</option>
          <option value="largest">Largest First</option>
          <option value="fastest">Fastest First</option>
        </select>
      </div>
    </div>
  );
}
