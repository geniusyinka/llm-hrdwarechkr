-- 001_init.sql
-- Core schema for auth, orgs, entitlements, workspaces, scenarios, and recommendations.

create table if not exists users (
  id uuid primary key,
  email text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists organizations (
  id uuid primary key,
  name text not null,
  plan text not null check (plan in ('free', 'pro', 'team', 'enterprise')),
  billing_customer_id text null,
  created_at timestamptz not null default now()
);

create table if not exists organization_members (
  id uuid primary key,
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role text not null check (role in ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists sessions (
  id uuid primary key,
  token text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists workspaces (
  id uuid primary key,
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  created_by uuid not null references users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_workspaces_org on workspaces(organization_id);

create table if not exists scenarios (
  id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  inputs_json jsonb not null,
  created_by uuid not null references users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create index if not exists idx_scenarios_workspace on scenarios(workspace_id);

create table if not exists recommendations (
  id uuid primary key,
  scenario_id uuid not null references scenarios(id) on delete cascade,
  rank int not null,
  model_id text not null,
  model_name text not null,
  quantization text not null,
  estimated_tps numeric not null,
  estimated_latency_ms numeric not null,
  estimated_monthly_cost_local_usd numeric not null,
  estimated_monthly_cost_cloud_usd numeric not null,
  fit_score numeric not null,
  explanation text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_recommendations_scenario on recommendations(scenario_id);
