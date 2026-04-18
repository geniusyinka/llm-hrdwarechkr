import { randomBytes, randomUUID } from "node:crypto";
import { withDb, readDb } from "./store";
import {
  MemberRole,
  OrganizationRecord,
  SessionRecord,
  UserRecord,
} from "./types";

const SESSION_TTL_DAYS = 30;

export interface AuthContext {
  session: SessionRecord;
  user: UserRecord;
  organization: OrganizationRecord;
  role: MemberRole;
}

function nowIso(): string {
  return new Date().toISOString();
}

function expiryIso(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString();
}

function buildOrgName(name: string, email: string): string {
  const trimmed = name.trim();
  if (trimmed.length > 0) {
    return `${trimmed}'s Org`;
  }
  return `${email.split("@")[0]}'s Org`;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function createOrResumeSession(input: {
  email: string;
  name?: string;
}): Promise<AuthContext & { token: string }> {
  const email = normalizeEmail(input.email);
  const name = (input.name ?? "").trim() || email.split("@")[0];
  const token = `sess_${randomUUID()}_${randomBytes(8).toString("hex")}`;

  return withDb((db) => {
    let user = db.users.find((u) => u.email === email);
    if (!user) {
      user = {
        id: randomUUID(),
        email,
        name,
        createdAt: nowIso(),
      };
      db.users.push(user);

      const organization: OrganizationRecord = {
        id: randomUUID(),
        name: buildOrgName(name, email),
        plan: "free",
        billingCustomerId: null,
        createdAt: nowIso(),
      };
      db.organizations.push(organization);

      db.members.push({
        id: randomUUID(),
        organizationId: organization.id,
        userId: user.id,
        role: "owner",
        createdAt: nowIso(),
      });
    } else if (!user.name && name) {
      user.name = name;
    }

    const membership = db.members.find((m) => m.userId === user.id);
    if (!membership) {
      throw new Error("User has no organization membership.");
    }

    const organization = db.organizations.find(
      (org) => org.id === membership.organizationId
    );
    if (!organization) {
      throw new Error("Organization not found for membership.");
    }

    const session: SessionRecord = {
      id: randomUUID(),
      token,
      userId: user.id,
      organizationId: organization.id,
      expiresAt: expiryIso(SESSION_TTL_DAYS),
      createdAt: nowIso(),
    };
    db.sessions.push(session);

    return {
      token,
      session,
      user,
      organization,
      role: membership.role,
    };
  });
}

function tokenFromRequest(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice("Bearer ".length).trim();
  }

  const sessionHeader = request.headers.get("x-session-token");
  if (sessionHeader) return sessionHeader.trim();

  return null;
}

export async function requireAuth(request: Request): Promise<AuthContext> {
  const token = tokenFromRequest(request);
  if (!token) {
    throw new Error("Missing session token.");
  }

  const db = await readDb();
  const session = db.sessions.find((s) => s.token === token);
  if (!session) {
    throw new Error("Invalid session token.");
  }

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    throw new Error("Session expired.");
  }

  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    throw new Error("Session user not found.");
  }

  const organization = db.organizations.find(
    (org) => org.id === session.organizationId
  );
  if (!organization) {
    throw new Error("Session organization not found.");
  }

  const membership = db.members.find(
    (m) => m.organizationId === organization.id && m.userId === user.id
  );
  if (!membership) {
    throw new Error("Organization membership not found.");
  }

  return {
    session,
    user,
    organization,
    role: membership.role,
  };
}

export function canManageWorkspace(role: MemberRole): boolean {
  return role === "owner" || role === "admin" || role === "member";
}
