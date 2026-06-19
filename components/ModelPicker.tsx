"use client";

import { useMemo, useRef, useState } from "react";
import { ModelEntry } from "@/lib/types";
import { formatParams } from "@/lib/utils";

interface ModelPickerProps {
  models: ModelEntry[];
  selectedId: string;
  onSelect: (id: string) => void;
  placeholder?: string;
}

export function ModelPicker({
  models,
  selectedId,
  onSelect,
  placeholder = "Search models…",
}: ModelPickerProps) {
  // selectedId may be empty (no selection) — tolerate that.
  const selected = models.find((m) => m.id === selectedId) ?? null;
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? models.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.family.toLowerCase().includes(q) ||
            m.ollamaName.toLowerCase().includes(q)
        )
      : models;
    return [...pool]
      .sort((a, b) => b.parametersBillions - a.parametersBillions)
      .slice(0, 40);
  }, [query, models]);

  function choose(id: string) {
    onSelect(id);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={open ? query : ""}
        placeholder={open ? "Search models…" : selected ? selected.name : placeholder}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          if (blurTimer.current) clearTimeout(blurTimer.current);
          setOpen(true);
        }}
        onBlur={() => {
          blurTimer.current = setTimeout(() => setOpen(false), 120);
        }}
        className={`w-full input-dark rounded-lg px-4 py-3 text-base ${
          open ? "" : "placeholder:text-[var(--foreground)] placeholder:font-medium"
        }`}
      />

      {open && (
        <ul className="absolute z-20 mt-2 w-full max-h-80 overflow-y-auto rounded-lg border border-[var(--rule)] bg-[var(--surface)] shadow-lg divide-y divide-[var(--rule)]">
          {matches.length === 0 && (
            <li className="px-4 py-3 text-sm text-[var(--muted)]">No models match.</li>
          )}
          {matches.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                // onMouseDown beats input onBlur so the click registers.
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(m.id);
                }}
                className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--surface-sunken)] ${
                  m.id === selectedId ? "bg-[var(--surface-sunken)]" : ""
                }`}
              >
                <span className="text-sm text-[var(--foreground)] truncate">{m.name}</span>
                <span className="text-xs text-[var(--muted)] font-mono shrink-0">
                  {formatParams(m.parametersBillions)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
