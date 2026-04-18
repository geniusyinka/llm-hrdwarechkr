"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { HardwareSelector } from "@/components/HardwareSelector";
import { FilterBar } from "@/components/FilterBar";
import { ModelGrid } from "@/components/ModelGrid";
import { SearchInput } from "@/components/SearchInput";
import { Toggle } from "@/components/Toggle";
import { Pagination } from "@/components/Pagination";
import { getCompatibleModels, sortModels } from "@/lib/calculations";
import { HardwarePreset, ModelEntry, SortStrategy } from "@/lib/types";
import hardwareData from "@/data/hardware.json";
import modelsData from "@/data/models.json";

const hardware = hardwareData.hardware as HardwarePreset[];
const models = modelsData.models as ModelEntry[];
const ITEMS_PER_PAGE = 25;

export default function Home() {
  const [selectedHardwareId, setSelectedHardwareId] = useState("mac-mini-m4-pro-64");
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>([]);
  const [sortStrategy, setSortStrategy] = useState<SortStrategy>("best-fit");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCloudComparison, setShowCloudComparison] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const selectedHardware = useMemo(
    () => hardware.find((h) => h.id === selectedHardwareId) || hardware[0],
    [selectedHardwareId]
  );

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
    if (bandwidth >= 800) return { label: "Excellent", color: "text-emerald-400", glow: "glow-emerald", barColor: "bg-emerald-500" };
    if (bandwidth >= 500) return { label: "Great", color: "text-cyan-400", glow: "glow-cyan", barColor: "bg-cyan-500" };
    if (bandwidth >= 300) return { label: "Good", color: "text-amber-400", glow: "glow-amber", barColor: "bg-amber-500" };
    return { label: "Basic", color: "text-zinc-400", glow: "", barColor: "bg-zinc-500" };
  };

  const bandwidthTier = getBandwidthTier(selectedHardware.memoryBandwidthGBs);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-[#0a0a0a]/90 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-white tracking-tight">
                LLM Hardware Checker
              </h1>
              <p className="text-sm text-zinc-500">
                Find compatible models for your hardware
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-500">
              <Link
                href="/pricing"
                className="px-2 py-1 rounded-md bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 hover:bg-cyan-500/15 transition-colors"
              >
                Pricing
              </Link>
              <span className="px-2 py-1 rounded-md bg-[#141419] border border-[#1f1f28]">
                {models.length} models
              </span>
              <span className="px-2 py-1 rounded-md bg-[#141419] border border-[#1f1f28]">
                {hardware.length} devices
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hardware selector */}
        <div className="max-w-lg mb-8">
          <label className="block text-sm font-medium text-zinc-400 mb-2">
            Select Your Hardware
          </label>
          <HardwareSelector
            hardware={hardware}
            selectedId={selectedHardwareId}
            onSelect={handleHardwareSelect}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 stagger-children">
          {/* Memory Card */}
          <div className="stat-card rounded-2xl p-5">
            <div className="flex items-center gap-2 text-zinc-500 text-sm mb-3">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span>Available Memory</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-white tracking-tight">{selectedHardware.memoryGB}</span>
              <span className="text-xl text-zinc-500">GB</span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                selectedHardware.brand === "Apple"
                  ? "bg-zinc-800 text-zinc-300"
                  : "bg-emerald-500/10 text-emerald-400"
              }`}>
                {selectedHardware.brand === "Apple" ? "Unified Memory" : "VRAM"}
              </span>
            </div>
          </div>

          {/* Bandwidth Card */}
          <div className={`stat-card rounded-2xl p-5 ${bandwidthTier.glow}`}>
            <div className="flex items-center gap-2 text-zinc-500 text-sm mb-3">
              <svg className="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Memory Bandwidth</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-white tracking-tight">{selectedHardware.memoryBandwidthGBs}</span>
              <span className="text-xl text-zinc-500">GB/s</span>
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-xs font-medium ${bandwidthTier.color}`}>
                  {bandwidthTier.label}
                </span>
                <span className="text-xs text-zinc-600">1000 GB/s max</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${bandwidthTier.barColor} rounded-full transition-all duration-500`}
                  style={{ width: `${Math.min(100, (selectedHardware.memoryBandwidthGBs / 1000) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Info Card */}
          <div className="stat-card rounded-2xl p-5 bg-gradient-to-br from-violet-500/5 to-cyan-500/5">
            <div className="flex items-center gap-2 text-violet-400 text-sm font-medium mb-3">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <span>Why Bandwidth Matters</span>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed">
              LLM inference is <span className="text-white font-medium">memory-bound</span>.
              Higher bandwidth directly translates to faster token generation,
              making it more important than raw compute power.
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <SearchInput
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search models by name, family, or capability..."
              />
            </div>
            <div className="stat-card rounded-xl px-4 py-3 flex items-center">
              <Toggle
                enabled={showCloudComparison}
                onChange={setShowCloudComparison}
                label="Compare to Cloud"
                description="vs GPT-4o / Claude"
              />
            </div>
          </div>
          <FilterBar
            selectedCapabilities={selectedCapabilities}
            onCapabilityToggle={handleCapabilityToggle}
            sortStrategy={sortStrategy}
            onSortChange={handleSortChange}
            modelCount={compatibleModels.length}
          />
        </div>

        {/* Pagination - Top */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="mb-8"
        />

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
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-zinc-600 text-center sm:text-left">
              Memory estimates based on typical usage. Speed estimates are theoretical maximums.
            </p>
            <div className="flex items-center gap-4 text-xs text-zinc-600">
              <span>Built for the local AI community</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
