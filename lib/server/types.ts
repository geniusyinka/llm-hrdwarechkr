export type Plan = "free" | "pro" | "team" | "enterprise";
export type MemberRole = "owner" | "admin" | "member" | "viewer";

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface OrganizationRecord {
  id: string;
  name: string;
  plan: Plan;
  billingCustomerId: string | null;
  createdAt: string;
}

export interface OrganizationMemberRecord {
  id: string;
  organizationId: string;
  userId: string;
  role: MemberRole;
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  token: string;
  userId: string;
  organizationId: string;
  expiresAt: string;
  createdAt: string;
}

export interface WorkspaceRecord {
  id: string;
  organizationId: string;
  name: string;
  createdBy: string;
  createdAt: string;
}

export interface ScenarioInputs {
  hardwareId: string;
  dailyRequests: number;
  avgPromptTokens: number;
  avgCompletionTokens: number;
  latencyTargetMs: number;
  monthlyBudgetUsd: number;
  electricityRateUsdPerKwh?: number;
  includeHardwareAmortization?: boolean;
  hardwarePurchaseUsd?: number;
}

export interface ScenarioRecord {
  id: string;
  workspaceId: string;
  name: string;
  inputs: ScenarioInputs;
  createdBy: string;
  createdAt: string;
}

export interface RecommendationConstraint {
  minTps?: number;
  maxMemoryGb?: number;
  mustIncludeCapabilities?: string[];
}

export interface RecommendationRecord {
  id: string;
  scenarioId: string;
  rank: number;
  modelId: string;
  modelName: string;
  quantization: string;
  estimatedTps: number;
  estimatedLatencyMs: number;
  estimatedMonthlyCostLocalUsd: number;
  estimatedMonthlyCostCloudUsd: number;
  fitScore: number;
  explanation: string;
  createdAt: string;
}

export type WatchTier = "free" | "pro";
export type WatchStatus = "active" | "unsubscribed";

// A consumer "watch this build" signup. Intentionally decoupled from the
// B2B users/orgs tables — these are email-only, no login.
export interface WatchRecord {
  id: string;
  email: string;
  buildId: string;
  budgetUsd: number | null;
  targetPriceUsd: number | null;
  tier: WatchTier;
  // Intent-to-pay signal captured before checkout exists.
  wantsPro: boolean;
  wouldPayUsd: number | null;
  status: WatchStatus;
  unsubToken: string;
  // Last build we alerted them about, to avoid repeat sends.
  lastNotifiedBuildId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DevDatabase {
  users: UserRecord[];
  organizations: OrganizationRecord[];
  members: OrganizationMemberRecord[];
  sessions: SessionRecord[];
  workspaces: WorkspaceRecord[];
  scenarios: ScenarioRecord[];
  recommendations: RecommendationRecord[];
  watches: WatchRecord[];
}
