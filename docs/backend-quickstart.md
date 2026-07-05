# Backend Quickstart (MVP)

This project now includes a local JSON-backed API implementation for:
- auth sessions
- plans and entitlement limits
- workspaces
- scenarios
- recommendation generation

The JSON persistence file is created at `data/dev-db.json` when first used.

## 1) Start the app
```bash
npm run dev
```

## 2) Create a session
```bash
curl -sS -X POST http://localhost:3000/api/auth/session \
  -H 'content-type: application/json' \
  -d '{"email":"you@example.com","name":"You"}'
```

Copy the `token` value from the response.

## 3) Create a workspace
```bash
curl -sS -X POST http://localhost:3000/api/workspaces \
  -H "authorization: Bearer <TOKEN>" \
  -H 'content-type: application/json' \
  -d '{"name":"Local AI Lab"}'
```

Copy the returned `workspace.id`.

## 4) Create a scenario
```bash
curl -sS -X POST http://localhost:3000/api/scenarios \
  -H "authorization: Bearer <TOKEN>" \
  -H 'content-type: application/json' \
  -d '{
    "workspaceId":"<WORKSPACE_ID>",
    "name":"Support Assistant",
    "inputs":{
      "hardwareId":"mac-mini-m4-pro-64",
      "dailyRequests":3000,
      "avgPromptTokens":900,
      "avgCompletionTokens":350,
      "latencyTargetMs":2500,
      "monthlyBudgetUsd":400
    }
  }'
```

Copy the returned `scenario.id`.

## 5) Generate recommendations
```bash
curl -sS -X POST http://localhost:3000/api/recommendations/generate \
  -H "authorization: Bearer <TOKEN>" \
  -H 'content-type: application/json' \
  -d '{
    "scenarioId":"<SCENARIO_ID>",
    "constraints":{
      "minTps":10,
      "mustIncludeCapabilities":["coding"]
    }
  }'
```

## 6) Fetch saved recommendations
```bash
curl -sS http://localhost:3000/api/recommendations/<SCENARIO_ID> \
  -H "authorization: Bearer <TOKEN>"
```

## Notes
- Migrations are defined in `db/migrations/001_init.sql` for production DB parity.
- Runtime storage for this MVP is JSON (`data/dev-db.json`) for fast local iteration.
