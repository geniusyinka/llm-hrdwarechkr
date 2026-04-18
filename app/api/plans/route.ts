import { PLAN_LIMITS } from "@/lib/server/entitlements";
import { ok } from "@/lib/server/http";

export const runtime = "nodejs";

export async function GET() {
  return ok({
    plans: [
      {
        id: "free",
        name: "Free",
        priceUsdMonthly: 0,
        limits: PLAN_LIMITS.free,
      },
      {
        id: "pro",
        name: "Pro",
        priceUsdMonthly: 15,
        limits: PLAN_LIMITS.pro,
      },
      {
        id: "team",
        name: "Team",
        priceUsdMonthly: 79,
        includedSeats: 5,
        extraSeatUsdMonthly: 12,
        limits: PLAN_LIMITS.team,
      },
      {
        id: "enterprise",
        name: "Enterprise",
        priceUsdMonthly: null,
        limits: PLAN_LIMITS.enterprise,
      },
    ],
  });
}
