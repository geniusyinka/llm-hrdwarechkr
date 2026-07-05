"use client";

import { HardwarePreset } from "@/lib/types";

interface HardwareSelectorProps {
  hardware: HardwarePreset[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function HardwareSelector({
  hardware,
  selectedId,
  onSelect,
}: HardwareSelectorProps) {
  const appleDevices = hardware.filter((h) => h.brand === "Apple");
  const nvidiaDevices = hardware.filter((h) => h.brand === "NVIDIA");

  return (
    <select
      value={selectedId}
      onChange={(e) => onSelect(e.target.value)}
      className="w-full px-4 py-3.5 text-base rounded-xl input-dark cursor-pointer font-medium"
    >
      <optgroup label="Apple Silicon">
        {appleDevices.map((device) => (
          <option key={device.id} value={device.id}>
            {device.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="NVIDIA GPUs">
        {nvidiaDevices.map((device) => (
          <option key={device.id} value={device.id}>
            {device.name}
          </option>
        ))}
      </optgroup>
    </select>
  );
}
