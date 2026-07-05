"use client";

import { AffiliateLink } from "@/lib/types";
import { affiliateHref } from "@/lib/affiliate";

interface AffiliateButtonProps {
  link: AffiliateLink;
  priceUSD: number;
  buildId: string;
  variant?: "primary" | "ghost";
}

// A buy link. Uses rel="sponsored nofollow" per FTC/Google guidance for
// affiliate links, opens in a new tab, and fires a lightweight click event
// hook so we can wire analytics later without touching callers.
export function AffiliateButton({
  link,
  priceUSD,
  buildId,
  variant = "primary",
}: AffiliateButtonProps) {
  const href = affiliateHref(link);

  const handleClick = () => {
    if (typeof window !== "undefined") {
      // Placeholder: route to your analytics of choice (Vercel Analytics,
      // Plausible, etc.). Kept dependency-free for now.
      window.dispatchEvent(
        new CustomEvent("affiliate:click", {
          detail: { buildId, vendor: link.vendor, priceUSD },
        })
      );
    }
  };

  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors";
  const styles =
    variant === "primary"
      ? "bg-[var(--foreground)] text-[var(--background)] hover:bg-[var(--accent)]"
      : "pill hover:border-[var(--foreground)]";

  return (
    <a
      href={href}
      onClick={handleClick}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      className={`${base} ${styles}`}
    >
      <span>
        Buy on {link.vendor} · ${priceUSD.toLocaleString()}
      </span>
      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M14 5l7 7m0 0l-7 7m7-7H3"
        />
      </svg>
    </a>
  );
}
