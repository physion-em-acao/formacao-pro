-- Etapa 3 — Estrutura de webhooks Eduzz com idempotência.

create type public.webhook_event_status as enum (
  'received',
  'processed',
  'ignored',
  'error'
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_event_id text,
  idempotency_key text not null,
  payload jsonb not null,
  status public.webhook_event_status not null default 'received',
  error_message text,
  processed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint webhook_events_idempotency_key_unique unique (idempotency_key)
);

create index webhook_events_provider_idx on public.webhook_events (provider);
create index webhook_events_status_idx on public.webhook_events (status);
create index webhook_events_created_at_idx on public.webhook_events (created_at desc);

alter table public.webhook_events enable row level security;

create policy "staff_webhook_events_select"
  on public.webhook_events for select
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]));

-- Inserções/atualizações via service role no route handler (bypass RLS).
