import { randomUUID } from "node:crypto";
import { canManageWorkspace, requireAuth } from "@/lib/server/auth";
import { badRequest, forbidden, notFound, ok, unauthorized } from "@/lib/server/http";
import { readDb, withDb } from "@/lib/server/store";
import { ScenarioInputs, ScenarioRecord } from "@/lib/server/types";

export const runtime = "nodejs";

interface ScenarioBody {
  workspaceId?: string;
  name?: string;
  inputs?: Partial<ScenarioInputs>;
}

function validateInputs(inputs?: Partial<ScenarioInputs>): string | null {
  if (!inputs) return "Scenario inputs are required.";
  if (!inputs.hardwareId) return "inputs.hardwareId is required.";
  if (!inputs.dailyRequests || inputs.dailyRequests <= 0) {
    return "inputs.dailyRequests must be greater than 0.";
  }
  if (!inputs.avgPromptTokens || inputs.avgPromptTokens <= 0) {
    return "inputs.avgPromptTokens must be greater than 0.";
  }
  if (!inputs.avgCompletionTokens || inputs.avgCompletionTokens <= 0) {
    return "inputs.avgCompletionTokens must be greater than 0.";
  }
  if (!inputs.latencyTargetMs || inputs.latencyTargetMs <= 0) {
    return "inputs.latencyTargetMs must be greater than 0.";
  }
  if (typeof inputs.monthlyBudgetUsd !== "number" || inputs.monthlyBudgetUsd < 0) {
    return "inputs.monthlyBudgetUsd must be 0 or greater.";
  }
  return null;
}

export async function GET(request: Request) {
  try {
    const auth = await requireAuth(request);
    const db = await readDb();
    const url = new URL(request.url);
    const workspaceId = url.searchParams.get("workspaceId");

    const orgWorkspaceIds = new Set(
      db.workspaces
        .filter((w) => w.organizationId === auth.organization.id)
        .map((w) => w.id)
    );

    const scenarios = db.scenarios.filter((scenario) => {
      if (!orgWorkspaceIds.has(scenario.workspaceId)) return false;
      if (workspaceId && scenario.workspaceId !== workspaceId) return false;
      return true;
    });

    return ok({ scenarios });
  } catch (error) {
    return unauthorized((error as Error).message);
  }
}

export async function POST(request: Request) {
  let body: ScenarioBody;
  try {
    body = (await request.json()) as ScenarioBody;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (!body.workspaceId) {
    return badRequest("workspaceId is required.");
  }
  if (!body.name || body.name.trim().length < 2) {
    return badRequest("Scenario name must be at least 2 characters.");
  }

  const validationError = validateInputs(body.inputs);
  if (validationError) {
    return badRequest(validationError);
  }

  try {
    const auth = await requireAuth(request);
    if (!canManageWorkspace(auth.role)) {
      return forbidden("Your role cannot create scenarios.");
    }

    const scenario = await withDb((db) => {
      const workspace = db.workspaces.find((w) => w.id === body.workspaceId);
      if (!workspace) {
        throw new Error("Workspace not found.");
      }
      if (workspace.organizationId !== auth.organization.id) {
        throw new Error("Workspace does not belong to your organization.");
      }

      const created: ScenarioRecord = {
        id: randomUUID(),
        workspaceId: workspace.id,
        name: body.name!.trim(),
        inputs: body.inputs as ScenarioInputs,
        createdBy: auth.user.id,
        createdAt: new Date().toISOString(),
      };
      db.scenarios.push(created);
      return created;
    });

    return ok({ scenario }, 201);
  } catch (error) {
    const message = (error as Error).message;
    if (message === "Workspace not found.") return notFound(message);
    if (message === "Workspace does not belong to your organization.") {
      return forbidden(message);
    }
    return unauthorized(message);
  }
}
