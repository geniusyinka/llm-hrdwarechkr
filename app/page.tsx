"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { HardwareSelector } from "@/components/HardwareSelector";
import { CustomHardwareForm, type CustomHardware } from "@/components/CustomHardwareForm";
import { ModelGrid } from "@/components/ModelGrid";
import { SearchInput } from "@/components/SearchInput";
import { Toggle } from "@/components/Toggle";
import { Pagination } from "@/components/Pagination";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCompatibleModels, sortModels } from "@/lib/calculations";
import { HardwarePreset, ModelEntry, SortStrategy } from "@/lib/types";
import { capitalize } from "@/lib/utils";
import hardwareData from "@/data/hardware.json";
import modelsData from "@/data/models.json";

type HardwareMode = "preset" | "custom";

const CAPABILITIES = ["coding", "reasoning", "general", "math", "creative"] as const;

const DEFAULT_CUSTOM: CustomHardware = {
  name: "Custom hardware",
  memoryGB: 32,
  memoryBandwidthGBs: 400,
  type: "dedicated",
};

const hardware = hardwareData.hardware as HardwarePreset[];
const models = modelsData.models as ModelEntry[];
const ITEMS_PER_PAGE = 25;

export default function Home() {
  const [hardwareMode, setHardwareMode] = useState<HardwareMode>("preset");
  const [selectedHardwareId, setSelectedHardwareId] = useState("mac-mini-m4-pro-64");
  const [customHardware, setCustomHardware] = useState<CustomHardware>(DEFAULT_CUSTOM);
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>([]);
  const [sortStrategy, setSortStrategy] = useState<SortStrategy>("best-fit");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCloudComparison, setShowCloudComparison] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const selectedHardware: HardwarePreset = useMemo(() => {
    if (hardwareMode === "custom") {
      const memoryGB = Number.isFinite(customHardware.memoryGB) && customHardware.memoryGB > 0 ? customHardware.memoryGB : 1;
      const bandwidth = Number.isFinite(customHardware.memoryBandwidthGBs) && customHardware.memoryBandwidthGBs > 0 ? customHardware.memoryBandwidthGBs : 1;
      return {
        id: "custom",
        name: customHardware.name.trim() || "Custom hardware",
        brand: customHardware.type === "unified" ? "Apple" : "NVIDIA",
        memoryGB,
        memoryBandwidthGBs: bandwidth,
        type: customHardware.type,
      };
    }
    return hardware.find((h) => h.id === selectedHardwareId) || hardware[0];
  }, [hardwareMode, selectedHardwareId, customHardware]);

  const compatibleModels = useMemo(() => {
    const compatible = getCompatibleModels(selectedHardware, models, {
      capabilityFilter: selectedCapabilities,
    });

    const searched = searchQuery.trim()
      ? compatible.filter((cm) => {
          const query = searchQuery.toLowerCase();
          return (
            cm.model.name.toLowerCase().includes(query) ||
            cm.model.family.toLowerCase().includes(query) ||
            cm.model.ollamaName.toLowerCase().includes(query) ||
            cm.model.capabilities.some((cap) => cap.toLowerCase().includes(query))
          );
        })
      : compatible;

    return sortModels(searched, sortStrategy);
  }, [selectedHardware, selectedCapabilities, sortStrategy, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(compatibleModels.length / ITEMS_PER_PAGE);
  const paginatedModels = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return compatibleModels.slice(start, start + ITEMS_PER_PAGE);
  }, [compatibleModels, currentPage]);

  const handleCapabilityToggle = (capability: string) => {
    setSelectedCapabilities((prev) =>
      prev.includes(capability)
        ? prev.filter((c) => c !== capability)
        : [...prev, capability]
    );
    setCurrentPage(1);
  };

  const handleHardwareSelect = (id: string) => {
    setSelectedHardwareId(id);
    setCurrentPage(1);
  };

  const handleModeChange = (mode: HardwareMode) => {
    setHardwareMode(mode);
    setCurrentPage(1);
  };

  const handleCustomChange = (next: CustomHardware) => {
    setCustomHardware(next);
    setCurrentPage(1);
  };

  const handleSortChange = (strategy: SortStrategy) => {
    setSortStrategy(strategy);
    setCurrentPage(1);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getBandwidthTier = (bandwidth: number) => {
    if (bandwidth >= 800) return { label: "Excellent", color: "text-[var(--accent)]", glow: "", barColor: "bg-[var(--accent)]" };
    if (bandwidth >= 500) return { label: "Great", color: "text-[var(--foreground)]", glow: "", barColor: "bg-[var(--foreground)]" };
    if (bandwidth >= 300) return { label: "Good", color: "text-[var(--muted)]", glow: "", barColor: "bg-[var(--muted)]" };
    return { label: "Basic", color: "text-[var(--muted-2)]", glow: "", barColor: "bg-[var(--muted-2)]" };
  };

  const bandwidthTier = getBandwidthTier(selectedHardware.memoryBandwidthGBs);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <SiteHeader />

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Buyer CTA: for people who don't own the hardware yet */}
        <Link
          href="/build"
          className="group flex items-center justify-between gap-4 rounded-2xl p-5 mb-8 border border-[var(--accent)]/30 bg-[var(--accent-soft)] transition-colors hover:border-[var(--accent)]"
        >
          <div>
            <div className="font-semibold text-[var(--foreground)]">
              Don&apos;t have the hardware yet? Start from your budget.
            </div>
            <div className="text-sm text-[var(--muted)] mt-0.5">
              Tell us what you can spend and get the best build to run local
              AI, with the honest cloud math.
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)]">
            What should I buy?
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8 items-start">
          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24 space-y-8">
            {/* Hardware */}
            <section>
              <label className="block text-sm font-medium text-[var(--muted)] mb-3">
                Your Hardware
              </label>
              <div className="flex items-center gap-6 mb-4 border-b border-[var(--rule)]">
                {(["preset", "custom"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleModeChange(mode)}
                    className={`pb-2 -mb-px text-sm transition-colors border-b-2 ${
                      hardwareMode === mode
                        ? "border-[var(--foreground)] text-[var(--foreground)] font-medium"
                        : "border-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {mode === "preset" ? "Preset" : "Custom"}
                  </button>
                ))}
              </div>
              {hardwareMode === "preset" ? (
                <HardwareSelector
                  hardware={hardware}
                  selectedId={selectedHardwareId}
                  onSelect={handleHardwareSelect}
                />
              ) : (
                <CustomHardwareForm value={customHardware} onChange={handleCustomChange} />
              )}
            </section>

            {/* Search */}
            <section>
              <label className="block text-sm font-medium text-[var(--muted)] mb-3">
                Search
              </label>
              <SearchInput
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Name, family, capability…"
              />
              <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                <span className="text-[var(--muted)] tabular-nums whitespace-nowrap">
                  <span className="text-[var(--foreground)] font-semibold">{compatibleModels.length}</span>{" "}
                  model{compatibleModels.length !== 1 ? "s" : ""}
                </span>
                <select
                  value={sortStrategy}
                  onChange={(e) => handleSortChange(e.target.value as SortStrategy)}
                  className="px-3 py-2 text-sm rounded-lg input-dark cursor-pointer"
                >
                  <option value="best-fit">Best Fit</option>
                  <option value="largest">Largest First</option>
                  <option value="fastest">Fastest First</option>
                </select>
              </div>
            </section>

            {/* Categories */}
            <section>
              <label className="block text-sm font-medium text-[var(--muted)] mb-3">
                Categories
              </label>
              <ul className="space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      selectedCapabilities.forEach((cap) => handleCapabilityToggle(cap));
                    }}
                    className={`block w-full text-left text-sm py-1.5 transition-colors ${
                      selectedCapabilities.length === 0
                        ? "text-[var(--foreground)] font-medium"
                        : "text-[var(--muted)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    All
                  </button>
                </li>
                {CAPABILITIES.map((cap) => {
                  const active = selectedCapabilities.includes(cap);
                  return (
                    <li key={cap}>
                      <button
                        type="button"
                        onClick={() => handleCapabilityToggle(cap)}
                        className={`block w-full text-left text-sm py-1.5 transition-colors ${
                          active
                            ? "text-[var(--foreground)] font-medium"
                            : "text-[var(--muted)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        {capitalize(cap)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Cloud comparison toggle */}
            <section>
              <Toggle
                enabled={showCloudComparison}
                onChange={setShowCloudComparison}
                label="Compare to Cloud"
                description="vs GPT-4o / Claude"
              />
            </section>
          </aside>

          {/* Main column */}
          <div>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 stagger-children">
              {/* Memory Card */}
              <div className="stat-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-[var(--muted)] text-sm mb-3">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>Available Memory</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[var(--foreground)] tracking-tight">{selectedHardware.memoryGB}</span>
                  <span className="text-xl text-[var(--muted)]">GB</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-transparent text-[var(--muted)] border border-[var(--rule)]">
                    {selectedHardware.brand === "Apple" ? "Unified Memory" : "VRAM"}
                  </span>
                </div>
              </div>

              {/* Bandwidth Card */}
              <div className="stat-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-[var(--muted)] text-sm mb-3">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  <span>Memory Bandwidth</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[var(--foreground)] tracking-tight">{selectedHardware.memoryBandwidthGBs}</span>
                  <span className="text-xl text-[var(--muted)]">GB/s</span>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-xs font-medium ${bandwidthTier.color}`}>
                      {bandwidthTier.label}
                    </span>
                    <span className="text-xs text-[var(--muted-2)]">1000 GB/s max</span>
                  </div>
                  <div className="h-1.5 bg-[var(--rule)] overflow-hidden">
                    <div
                      className={`h-full ${bandwidthTier.barColor} transition-all duration-500`}
                      style={{ width: `${Math.min(100, (selectedHardware.memoryBandwidthGBs / 1000) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Info Card */}
              <div className="stat-card rounded-2xl p-5">
                <div className="flex items-center gap-2 text-[var(--muted)] text-sm font-medium mb-3">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>Why Bandwidth Matters</span>
                </div>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  LLM inference is <span className="text-[var(--foreground)] font-medium">memory bound</span>.
                  Higher bandwidth directly translates to faster token generation,
                  making it more important than raw compute power.
                </p>
              </div>
            </div>

            {/* Model grid */}
            <ModelGrid
              models={paginatedModels}
              hardware={selectedHardware}
              showCloudComparison={showCloudComparison}
              currentPage={currentPage}
            />

            {/* Pagination - Bottom */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              className="mt-10"
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
