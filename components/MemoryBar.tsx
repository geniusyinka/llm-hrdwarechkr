interface MemoryBarProps {
  usagePercent: number;
  usedGB: number;
  totalGB: number;
}

export function MemoryBar({ usagePercent, usedGB, totalGB }: MemoryBarProps) {
  // Editorial palette: ink for safe, accent only when usage is critical (>=90%)
  const isCritical = usagePercent >= 90;
  const barColor = isCritical ? "bg-[var(--accent)]" : "bg-[var(--foreground)]";
  const textColor = isCritical ? "text-[var(--accent)]" : "text-[var(--foreground)]";

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1.5">
        <span className={`font-mono font-medium ${textColor}`}>{usedGB.toFixed(1)} GB</span>
        <span className="text-[var(--muted-2)]">{totalGB} GB</span>
      </div>
      <div className="memory-bar-track h-2">
        <div
          className={`memory-bar-fill h-full ${barColor}`}
          style={{ width: `${Math.min(100, usagePercent)}%` }}
        />
      </div>
    </div>
  );
}
