import { requireAuth } from "@/lib/server/auth";
import {
  badRequest,
  forbidden,
  notFound,
  ok,
  unauthorized,
} from "@/lib/server/http";
import {
  generateScenarioRecommendations,
  toRecommendationRecord,
} from "@/lib/server/recommendations";
import { readDb, withDb } from "@/lib/server/store";
import { RecommendationConstraint } from "@/lib/server/types";

export const runtime = "nodejs";

interface GenerateBody {
  scenarioId?: string;
  constraints?: RecommendationConstraint;
}

export async function POST(request: Request) {
  let body: GenerateBody;
  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (!body.scenarioId) {
    return badRequest("scenarioId is required.");
  }

  try {
    const auth = await requireAuth(request);
    const db = await readDb();

    const scenario = db.scenarios.find((s) => s.id === body.scenarioId);
    if (!scenario) {
      return notFound("Scenario not found.");
    }

    const workspace = db.workspaces.find((w) => w.id === scenario.workspaceId);
    if (!workspace) {
      return notFound("Scenario workspace not found.");
    }
    if (workspace.organizationId !== auth.organization.id) {
      return forbidden("Scenario does not belong to your organization.");
    }

    const generated = generateScenarioRecommendations(
      scenario,
      body.constraints ?? {}
    );

    const records = await withDb((mutableDb) => {
      mutableDb.recommendations = mutableDb.recommendations.filter(
        (r) => r.scenarioId !== scenario.id
      );
      const created = generated.map((entry) =>
        toRecommendationRecord(scenario.id, entry)
      );
      mutableDb.recommendations.push(...created);
      return created;
    });

    return ok({
      scenarioId: scenario.id,
      generatedAt: new Date().toISOString(),
      resultCount: records.length,
      results: records,
    });
  } catch (error) {
    const message = (error as Error).message;
    return unauthorized(message);
  }
}
