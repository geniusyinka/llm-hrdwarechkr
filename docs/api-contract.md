# LLM Hardware Checker API Contract (Draft)

## Scope
This contract defines backend entities and endpoints required for:
- plan-based pricing
- scenario simulation and recommendations
- team collaboration and governance
- usage tracking and billing entitlement checks

## Plans And Entitlements
Server-side enforcement is required for all paid gates.

| Plan | Workspaces | Exports | Team Features | Policies | SSO |
| --- | --- | --- | --- | --- | --- |
| Free | 1 | No | No | No | No |
| Pro | Unlimited | Yes | No | No | No |
| Team | Unlimited | Yes | Yes | Yes | No |
| Enterprise | Custom | Yes | Yes | Yes | Yes |

## Data Model

### `users`
- `id` (uuid, pk)
- `email` (text, unique)
- `name` (text)
- `created_at` (timestamp)

### `organizations`
- `id` (uuid, pk)
- `name` (text)
- `plan` (enum: `free`, `pro`, `team`, `enterprise`)
- `billing_customer_id` (text, nullable)
- `created_at` (timestamp)

### `organization_members`
- `id` (uuid, pk)
- `organization_id` (uuid, fk)
- `user_id` (uuid, fk)
- `role` (enum: `owner`, `admin`, `member`, `viewer`)
- `created_at` (timestamp)

### `workspaces`
- `id` (uuid, pk)
- `organization_id` (uuid, fk)
- `name` (text)
- `created_by` (uuid, fk -> users.id)
- `created_at` (timestamp)

### `hardware_profiles`
- `id` (uuid, pk)
- `workspace_id` (uuid, fk)
- `name` (text)
- `brand` (enum: `Apple`, `NVIDIA`, `Other`)
- `memory_gb` (numeric)
- `bandwidth_gbs` (numeric)
- `metadata_json` (jsonb)
- `created_at` (timestamp)

### `models_catalog`
- `id` (uuid, pk)
- `source` (enum: `internal`, `ollama`, `custom`)
- `name` (text)
- `family` (text)
- `params_b` (numeric)
- `capabilities_json` (jsonb)
- `default_quantizations_json` (jsonb)
- `updated_at` (timestamp)

### `scenarios`
- `id` (uuid, pk)
- `workspace_id` (uuid, fk)
- `name` (text)
- `inputs_json` (jsonb)  
  Example: `{ "daily_requests": 5000, "avg_prompt_tokens": 1200, "avg_completion_tokens": 500, "latency_target_ms": 2500, "monthly_budget_usd": 500 }`
- `created_by` (uuid, fk -> users.id)
- `created_at` (timestamp)

### `recommendations`
- `id` (uuid, pk)
- `scenario_id` (uuid, fk)
- `rank` (int)
- `model_id` (uuid, fk -> models_catalog.id)
- `quantization` (text)
- `estimated_tps` (numeric)
- `estimated_monthly_cost` (numeric)
- `fit_score` (numeric)
- `explanation_json` (jsonb)
- `created_at` (timestamp)

### `policy_templates`
- `id` (uuid, pk)
- `organization_id` (uuid, fk)
- `name` (text)
- `constraints_json` (jsonb)
- `is_default` (bool)
- `created_at` (timestamp)

### `exports`
- `id` (uuid, pk)
- `workspace_id` (uuid, fk)
- `type` (enum: `csv`, `pdf`)
- `status` (enum: `queued`, `processing`, `completed`, `failed`)
- `file_url` (text, nullable)
- `created_by` (uuid, fk -> users.id)
- `created_at` (timestamp)

### `usage_events`
- `id` (uuid, pk)
- `organization_id` (uuid, fk)
- `user_id` (uuid, fk)
- `event_type` (text)
- `event_payload_json` (jsonb)
- `created_at` (timestamp)

### `subscriptions`
- `id` (uuid, pk)
- `organization_id` (uuid, fk)
- `provider` (enum: `stripe`)
- `provider_subscription_id` (text, unique)
- `status` (enum: `trialing`, `active`, `past_due`, `canceled`)
- `current_period_end` (timestamp)
- `created_at` (timestamp)

## Endpoint Contract

### Authentication
#### `POST /api/auth/session`
- Purpose: create or refresh an authenticated session
- Request:
```json
{ "email": "user@example.com", "password": "********" }
```
- Response:
```json
{
  "user": { "id": "uuid", "email": "user@example.com", "name": "Jane" },
  "organization": { "id": "uuid", "plan": "free", "role": "owner" }
}
```

### Plans And Billing
#### `GET /api/plans`
- Purpose: return public plans and limits

#### `POST /api/billing/checkout`
- Purpose: start checkout for plan upgrade
- Request:
```json
{ "organizationId": "uuid", "targetPlan": "pro", "billingCycle": "monthly" }
```
- Response:
```json
{ "checkoutUrl": "https://checkout.stripe.com/..." }
```

#### `POST /api/billing/webhook`
- Purpose: receive provider events and update `subscriptions`

### Workspaces
#### `GET /api/workspaces`
- Purpose: list workspaces for current org

#### `POST /api/workspaces`
- Entitlement: workspace count by plan
- Request:
```json
{ "name": "My Lab" }
```

### Hardware Profiles
#### `POST /api/hardware-profiles`
- Request:
```json
{
  "workspaceId": "uuid",
  "name": "MacBook Pro M4 Max",
  "brand": "Apple",
  "memoryGB": 64,
  "bandwidthGBs": 546,
  "metadata": { "cpu": "M4 Max", "notes": "personal laptop" }
}
```

### Models
#### `GET /api/models`
- Purpose: query model catalog
- Query params: `family`, `capability`, `maxMemoryGB`, `search`, `page`, `pageSize`

### Scenarios And Recommendations
#### `POST /api/scenarios`
- Request:
```json
{
  "workspaceId": "uuid",
  "name": "Support chatbot baseline",
  "inputs": {
    "daily_requests": 3000,
    "avg_prompt_tokens": 800,
    "avg_completion_tokens": 400,
    "latency_target_ms": 2500,
    "monthly_budget_usd": 350
  }
}
```

#### `POST /api/recommendations/generate`
- Purpose: generate ranked options for a scenario
- Request:
```json
{
  "scenarioId": "uuid",
  "constraints": {
    "min_tps": 20,
    "max_memory_gb": 24,
    "must_include_capabilities": ["coding", "reasoning"]
  }
}
```
- Response:
```json
{
  "scenarioId": "uuid",
  "results": [
    {
      "rank": 1,
      "modelId": "uuid",
      "quantization": "Q8_0",
      "estimatedTps": 31.5,
      "estimatedMonthlyCost": 88.3,
      "fitScore": 92.1
    }
  ]
}
```

#### `GET /api/recommendations/:scenarioId`
- Purpose: fetch latest stored recommendation set

### Governance (Team+)
#### `POST /api/policies`
- Entitlement: `team` and `enterprise`
- Request:
```json
{
  "organizationId": "uuid",
  "name": "privacy-first",
  "constraints": {
    "allow_cloud": false,
    "require_open_weights": true,
    "max_monthly_cost_usd": 500
  }
}
```

### Exports (Pro+)
#### `POST /api/exports`
- Entitlement: `pro`, `team`, `enterprise`
- Request:
```json
{ "workspaceId": "uuid", "type": "pdf", "scenarioId": "uuid" }
```

### Usage
#### `GET /api/usage`
- Purpose: org-level counters for billing/limits dashboards

## Cross-Cutting Concerns
- Auth: session-bound user and org context on every protected endpoint.
- Authorization: role checks (`owner`, `admin`, `member`, `viewer`) and plan checks.
- Rate limits:
  - `generate` endpoints should have per-org limits.
  - webhook endpoints should validate signatures and skip rate limiting.
- Idempotency:
  - billing webhook handlers must be idempotent.
  - export creation should support idempotency keys.
- Observability:
  - log recommendation generation inputs, output cardinality, latency, and failures.

## Suggested Implementation Order
1. Entitlement middleware + `GET /api/plans`.
2. Billing checkout + webhook subscription sync.
3. Workspace, hardware profile, scenario persistence.
4. Recommendation generation endpoint.
5. Exports and usage dashboards.
6. Team policy endpoints and role-based controls.
