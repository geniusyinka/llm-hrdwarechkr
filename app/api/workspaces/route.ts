import { randomUUID } from "node:crypto";
import { canManageWorkspace, requireAuth } from "@/lib/server/auth";
import { canCreateWorkspace } from "@/lib/server/entitlements";
import { badRequest, forbidden, ok, unauthorized } from "@/lib/server/http";
import { readDb, withDb } from "@/lib/server/store";
import { WorkspaceRecord } from "@/lib/server/types";

export const runtime = "nodejs";

interface CreateWorkspaceBody {
  name?: string;
}

export async function GET(request: Request) {
  try {
    const auth = await requireAuth(request);
    const db = await readDb();
    const workspaces = db.workspaces.filter(
      (w) => w.organizationId === auth.organization.id
    );
    return ok({ workspaces });
  } catch (error) {
    return unauthorized((error as Error).message);
  }
}

export async function POST(request: Request) {
  let body: CreateWorkspaceBody;
  try {
    body = (await request.json()) as CreateWorkspaceBody;
  } catch {
    return badRequest("Invalid JSON body.");
  }

  if (!body.name || body.name.trim().length < 2) {
    return badRequest("Workspace name must be at least 2 characters.");
  }

  try {
    const auth = await requireAuth(request);
    if (!canManageWorkspace(auth.role)) {
      return forbidden("Your role cannot create workspaces.");
    }

    const created = await withDb((db) => {
      const existing = db.workspaces.filter(
        (w) => w.organizationId === auth.organization.id
      ).length;
      if (!canCreateWorkspace(auth.organization.plan, existing)) {
        throw new Error("Plan limit reached for workspaces.");
      }

      const workspace: WorkspaceRecord = {
        id: randomUUID(),
        organizationId: auth.organization.id,
        name: body.name!.trim(),
        createdBy: auth.user.id,
        createdAt: new Date().toISOString(),
      };
      db.workspaces.push(workspace);
      return workspace;
    });

    return ok({ workspace: created }, 201);
  } catch (error) {
    const message = (error as Error).message;
    if (message === "Plan limit reached for workspaces.") {
      return forbidden(message);
    }
    return unauthorized(message);
  }
}
