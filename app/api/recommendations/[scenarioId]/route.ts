import { requireAuth } from "@/lib/server/auth";
import { forbidden, notFound, ok, unauthorized } from "@/lib/server/http";
import { readDb } from "@/lib/server/store";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ scenarioId: string }> }
) {
  try {
    const auth = await requireAuth(request);
    const { scenarioId } = await context.params;
    const db = await readDb();

    const scenario = db.scenarios.find((s) => s.id === scenarioId);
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

    const results = db.recommendations
      .filter((r) => r.scenarioId === scenarioId)
      .sort((a, b) => a.rank - b.rank);

    return ok({
      scenarioId,
      resultCount: results.length,
      results,
    });
  } catch (error) {
    return unauthorized((error as Error).message);
  }
}
