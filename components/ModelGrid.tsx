import { CompatibleModel, HardwarePreset } from "@/lib/types";
import { ModelCard } from "./ModelCard";

interface ModelGridProps {
  models: CompatibleModel[];
  hardware: HardwarePreset;
  showCloudComparison?: boolean;
  currentPage?: number;
}

export function ModelGrid({ models, hardware, showCloudComparison = false, currentPage = 1 }: ModelGridProps) {
  if (models.length === 0) {
    return (
      <div className="text-center py-20 px-4">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-[var(--surface)] border border-[var(--rule)] flex items-center justify-center">
          <svg
            className="w-8 h-8 text-[var(--muted-2)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-[var(--foreground)] mb-2">
          No compatible models found
        </h3>
        <p className="text-[var(--muted)] max-w-md mx-auto">
          Try selecting hardware with more memory, or adjust your filters to see
          available models.
        </p>
      </div>
    );
  }

  // Only show recommended section on page 1
  const showRecommended = currentPage === 1;
  const recommended = showRecommended ? models.slice(0, 3) : [];
  const rest = showRecommended ? models.slice(3) : models;

  return (
    <div className="space-y-10">
      {/* Recommended section - only on page 1 */}
      {showRecommended && recommended.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center">
              <svg className="w-4 h-4 text-[var(--background)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <h2 className="section-header text-xl text-[var(--foreground)]">
              Top Picks for Your Hardware
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
            {recommended.map((model) => (
              <ModelCard
                key={model.model.id}
                compatibleModel={model}
                hardware={hardware}
                isRecommended
                showCloudComparison={showCloudComparison}
              />
            ))}
          </div>
        </section>
      )}

      {/* All compatible models */}
      {rest.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[var(--foreground)] flex items-center justify-center">
              <svg className="w-4 h-4 text-[var(--background)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <h2 className="section-header text-xl text-[var(--foreground)]">
              {showRecommended ? "All Compatible Models" : "Compatible Models"}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((model) => (
              <ModelCard
                key={model.model.id}
                compatibleModel={model}
                hardware={hardware}
                showCloudComparison={showCloudComparison}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
