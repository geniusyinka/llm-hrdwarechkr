import { Plan } from "./types";

export interface PlanLimits {
  maxWorkspaces: number | null;
  exports: boolean;
  teamFeatures: boolean;
  policies: boolean;
  sso: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxWorkspaces: 1,
    exports: false,
    teamFeatures: false,
    policies: false,
    sso: false,
  },
  pro: {
    maxWorkspaces: null,
    exports: true,
    teamFeatures: false,
    policies: false,
    sso: false,
  },
  team: {
    maxWorkspaces: null,
    exports: true,
    teamFeatures: true,
    policies: true,
    sso: false,
  },
  enterprise: {
    maxWorkspaces: null,
    exports: true,
    teamFeatures: true,
    policies: true,
    sso: true,
  },
};

export function canCreateWorkspace(
  plan: Plan,
  existingWorkspaceCount: number
): boolean {
  const limits = PLAN_LIMITS[plan];
  if (limits.maxWorkspaces === null) return true;
  return existingWorkspaceCount < limits.maxWorkspaces;
}
