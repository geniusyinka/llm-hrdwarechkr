import { badRequest, ok } from "@/lib/server/http";
import { createOrUpdateWatch } from "@/lib/server/watches";
import { sendWatchConfirmation } from "@/lib/server/email";
import { getBuildById } from "@/lib/builds";
import { PRO_PRICE_USD } from "@/lib/pricing";
import { Build } from "@/lib/types";
import buildsData from "@/data/builds.json";

export const runtime = "nodejs";

const builds = buildsData.builds as Build[];

interface WatchBody {
  email?: string;
  buildId?: string;
  budgetUsd?: number;
  targetPriceUsd?: number;
  wantsPro?: boolean;
}

export async function POST(request: Request) {
  let body: WatchBody;
  try {
    body = (await request.json()) as WatchBody;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (!body.email || !body.email.includes("@")) {
    return badRequest("A valid email is required.");
  }

  const build = body.buildId ? getBuildById(builds, body.buildId) : null;
  if (!build) {
    return badRequest("Unknown build.");
  }

  const wantsPro = Boolean(body.wantsPro);

  try {
    const watch = await createOrUpdateWatch({
      email: body.email,
      buildId: build.id,
      budgetUsd: body.budgetUsd ?? null,
      targetPriceUsd: body.targetPriceUsd ?? null,
      wantsPro,
      // Captured pay-intent for pricing validation before checkout exists.
      wouldPayUsd: wantsPro ? PRO_PRICE_USD : null,
    });

    // Fire-and-forget confirmation; capture must not fail if email is off.
    sendWatchConfirmation({
      to: watch.email,
      build,
      unsubToken: watch.unsubToken,
      wantsPro: watch.wantsPro,
    }).catch(() => {});

    return ok({
      watched: true,
      buildId: build.id,
      tier: watch.tier,
      wantsPro: watch.wantsPro,
    });
  } catch (error) {
    return badRequest((error as Error).message);
  }
}
