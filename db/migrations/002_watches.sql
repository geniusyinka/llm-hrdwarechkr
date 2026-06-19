-- 002_watches.sql
-- Consumer "watch this build" signups. Email-only, decoupled from users/orgs.

create table if not exists watches (
  id uuid primary key,
  email text not null,
  build_id text not null,
  budget_usd numeric null,
  target_price_usd numeric null,
  tier text not null default 'free' check (tier in ('free', 'pro')),
  wants_pro boolean not null default false,
  would_pay_usd numeric null,
  status text not null default 'active' check (status in ('active', 'unsubscribed')),
  unsub_token text not null unique,
  last_notified_build_id text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, build_id)
);

create index if not exists idx_watches_email on watches(email);
create index if not exists idx_watches_status on watches(status);
