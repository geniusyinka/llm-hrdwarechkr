import { ok, unauthorized } from "@/lib/server/http";
import { listActiveWatches, markNotified } from "@/lib/server/watches";
import { sendBetterPickAlert } from "@/lib/server/email";
import { getBuildById, getBuildsForBudget } from "@/lib/builds";
import { Build, ModelEntry } from "@/lib/types";
import buildsData from "@/data/builds.json";
import modelsData from "@/data/models.json";

export const runtime = "nodejs";
export const maxDuration = 60;

const builds = buildsData.builds as Build[];
const models = modelsData.models as ModelEntry[];

// Retention engine. Run on a schedule (Vercel cron) — for each active watch,
// if the current best-value build in their budget differs from what they're
// watching (and from the last thing we told them), email the upgrade.
// This fires whenever we curate data/builds.json, no price API required (yet).
function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // fail closed
  const header = request.headers.get("authorization");
  const url = new URL(request.url);
  return (
    header === `Bearer ${secret}` || url.searchParams.get("secret") === secret
  );
}

export async function POST(request: Request) {
  if (!authorized(request)) return unauthorized("Bad cron secret.");

  const watches = await listActiveWatches();
  let sent = 0;
  let skipped = 0;

  for (const watch of watches) {
    const watched = getBuildById(builds, watch.buildId);
    if (!watched) {
      skipped++;
      continue;
    }

    const budget = watch.budgetUsd ?? watched.priceUSD;
    const ranked = getBuildsForBudget(budget, builds, models);
    const best = ranked[0]?.build;

    // Nothing better, or it's the build they already watch / were last told.
    if (
      !best ||
      best.id === watch.buildId ||
      best.id === watch.lastNotifiedBuildId
    ) {
      skipped++;
      continue;
    }

    const okSent = await sendBetterPickAlert({
      to: watch.email,
      watched,
      better: best,
      budgetUsd: watch.budgetUsd,
      unsubToken: watch.unsubToken,
    });
    if (okSent) {
      await markNotified(watch.id, best.id);
      sent++;
    } else {
      skipped++;
    }
  }

  return ok({ processed: watches.length, sent, skipped });
}

// Allow GET too so Vercel cron (which issues GET) can trigger it.
export const GET = POST;
