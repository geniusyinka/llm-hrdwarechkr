interface MemoryBarProps {
  usagePercent: number;
  usedGB: number;
  totalGB: number;
}

export function MemoryBar({ usagePercent, usedGB, totalGB }: MemoryBarProps) {
  // Determine color based on usage
  let barColor: string;
  let textColor: string;
  if (usagePercent < 50) {
    barColor = "bg-emerald-500";
    textColor = "text-emerald-400";
  } else if (usagePercent < 75) {
    barColor = "bg-cyan-500";
    textColor = "text-cyan-400";
  } else if (usagePercent < 90) {
    barColor = "bg-amber-500";
    textColor = "text-amber-400";
  } else {
    barColor = "bg-rose-500";
    textColor = "text-rose-400";
  }

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1.5">
        <span className={`font-mono font-medium ${textColor}`}>{usedGB.toFixed(1)} GB</span>
        <span className="text-zinc-600">{totalGB} GB</span>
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
