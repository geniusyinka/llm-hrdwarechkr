import { AffiliateLink } from "./types";

// Affiliate tags. Set these in env (NEXT_PUBLIC_* so they reach the client).
// Leaving them blank just yields a clean, untagged link — safe to ship.
const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG ?? "";

// Decorate a vendor URL with the right affiliate tag.
export function affiliateHref(link: AffiliateLink): string {
  try {
    const url = new URL(link.url);
    if (link.vendor.toLowerCase() === "amazon" && AMAZON_TAG) {
      url.searchParams.set("tag", AMAZON_TAG);
    }
    return url.toString();
  } catch {
    return link.url;
  }
}

// Whether a link actually earns us anything (drives "buy" vs plain "view").
export function isMonetized(link: AffiliateLink): boolean {
  return link.vendor.toLowerCase() === "amazon" && AMAZON_TAG.length > 0;
}
