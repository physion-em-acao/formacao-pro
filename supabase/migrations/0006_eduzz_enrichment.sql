-- Etapa 3b — Identificadores Eduzz/Nutror e metadados de webhook.

alter table public.enrollments
  add column if not exists eduzz_invoice_id text,
  add column if not exists eduzz_contract_id text,
  add column if not exists eduzz_sale_id text;

create unique index if not exists enrollments_eduzz_invoice_id_unique
  on public.enrollments (eduzz_invoice_id)
  where eduzz_invoice_id is not null;

create index if not exists enrollments_eduzz_contract_id_idx
  on public.enrollments (eduzz_contract_id)
  where eduzz_contract_id is not null;

alter table public.courses
  add column if not exists nutror_course_hash text;

create unique index if not exists courses_nutror_course_hash_unique
  on public.courses (nutror_course_hash)
  where nutror_course_hash is not null;

alter table public.webhook_events
  add column if not exists event_name text;

create index if not exists webhook_events_event_name_idx
  on public.webhook_events (provider, event_name);

create unique index if not exists webhook_events_provider_external_event_id_unique
  on public.webhook_events (provider, external_event_id)
  where external_event_id is not null;
