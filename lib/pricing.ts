// Pricing for the paid "Pro Watch" tier. One knob so we can test price points
// ($5 to $20) without touching feature code. Switch BILLING to "annual" later.
export const PRO_PRICE_USD = 9;
export const PRO_BILLING: "one-time" | "annual" = "one-time";

export const PRO_FEATURES = [
  "Instant price drop alerts (not monthly)",
  "Individual part tracking: get pinged when a 5090 dips",
  "Unlimited watched builds",
  "Alerts when a new model becomes runnable in your budget",
];

export function proPriceLabel(): string {
  return PRO_BILLING === "annual"
    ? `$${PRO_PRICE_USD}/yr`
    : `$${PRO_PRICE_USD} once`;
}
