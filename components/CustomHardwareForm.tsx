"use client";

export interface CustomHardware {
  name: string;
  memoryGB: number;
  memoryBandwidthGBs: number;
  type: "unified" | "dedicated";
}

interface CustomHardwareFormProps {
  value: CustomHardware;
  onChange: (value: CustomHardware) => void;
}

export function CustomHardwareForm({ value, onChange }: CustomHardwareFormProps) {
  const update = <K extends keyof CustomHardware>(key: K, v: CustomHardware[K]) => {
    onChange({ ...value, [key]: v });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] mb-1.5">
          Name
        </label>
        <input
          type="text"
          value={value.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="My rig"
          className="block w-full px-4 py-2.5 text-sm rounded-lg input-dark"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] mb-1.5">
            Memory (GB)
          </label>
          <input
            type="number"
            min={1}
            step={1}
            value={Number.isFinite(value.memoryGB) ? value.memoryGB : ""}
            onChange={(e) => update("memoryGB", e.target.valueAsNumber)}
            className="block w-full px-4 py-2.5 text-sm rounded-lg input-dark font-mono"
          />
        </div>
        <div>
          <label className="block text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] mb-1.5">
            Bandwidth (GB/s)
          </label>
          <input
            type="number"
            min={1}
            step={1}
            value={Number.isFinite(value.memoryBandwidthGBs) ? value.memoryBandwidthGBs : ""}
            onChange={(e) => update("memoryBandwidthGBs", e.target.valueAsNumber)}
            className="block w-full px-4 py-2.5 text-sm rounded-lg input-dark font-mono"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] mb-1.5">
          Memory Type
        </label>
        <div className="inline-flex border border-[var(--rule)] rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => update("type", "unified")}
            className={`px-4 py-2 text-sm transition-colors ${
              value.type === "unified"
                ? "bg-[var(--foreground)] text-[var(--background)]"
                : "bg-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            Unified
          </button>
          <button
            type="button"
            onClick={() => update("type", "dedicated")}
            className={`px-4 py-2 text-sm border-l border-[var(--rule)] transition-colors ${
              value.type === "dedicated"
                ? "bg-[var(--foreground)] text-[var(--background)]"
                : "bg-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            Dedicated
          </button>
        </div>
      </div>

      <p className="text-xs text-[var(--muted-2)] leading-relaxed">
        Bandwidth lives on the GPU/SoC spec sheet — e.g. RTX 4090 = 1008 GB/s, M4 Pro = 273 GB/s,
        M2 Ultra = 800 GB/s.
      </p>
    </div>
  );
}
