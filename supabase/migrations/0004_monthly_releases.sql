-- Etapa 4 — Lançamentos mensais, conteúdos e régua de comunicações.

create type public.monthly_release_status as enum (
  'planned',
  'announced',
  'live_scheduled',
  'live_completed',
  'recording_pending',
  'published',
  'canceled'
);

create type public.communication_type as enum (
  'theme_announcement',
  'syllabus_announcement',
  'live_invitation',
  'recording_available'
);

create type public.release_communication_status as enum (
  'planned',
  'draft_created',
  'awaiting_approval',
  'sent',
  'canceled',
  'error',
  'needs_admin_decision'
);

create type public.release_content_type as enum (
  'video',
  'pdf',
  'material',
  'link',
  'other'
);

create table public.monthly_releases (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  reference_month date not null,
  title text not null,
  description text,
  syllabus text,
  professor text,
  live_at timestamptz not null,
  timezone text not null default 'America/Sao_Paulo',
  live_url text,
  status public.monthly_release_status not null default 'planned',
  recording_url text,
  recording_published_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint monthly_releases_course_month_unique unique (course_id, reference_month),
  constraint monthly_releases_reference_month_day check (
    extract(day from reference_month) = 1
  )
);

create table public.release_contents (
  id uuid primary key default gen_random_uuid(),
  monthly_release_id uuid not null references public.monthly_releases (id) on delete cascade,
  title text not null,
  description text,
  content_type public.release_content_type not null default 'other',
  content_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.release_communication_rules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses (id) on delete cascade,
  communication_type public.communication_type not null,
  days_before_live integer,
  enabled boolean not null default true,
  template_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint release_communication_rules_days_check check (
    (
      communication_type = 'recording_available'
      and days_before_live is null
    )
    or (
      communication_type <> 'recording_available'
      and days_before_live is not null
      and days_before_live >= 0
    )
  )
);

create unique index release_communication_rules_global_type_uidx
  on public.release_communication_rules (communication_type)
  where course_id is null;

create unique index release_communication_rules_course_type_uidx
  on public.release_communication_rules (course_id, communication_type)
  where course_id is not null;

create table public.release_communications (
  id uuid primary key default gen_random_uuid(),
  monthly_release_id uuid not null references public.monthly_releases (id) on delete cascade,
  communication_type public.communication_type not null,
  scheduled_at timestamptz,
  status public.release_communication_status not null default 'planned',
  mailchimp_campaign_id text,
  campaign_id uuid,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz,
  sent_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint release_communications_unique_type unique (monthly_release_id, communication_type)
);

create index monthly_releases_course_id_idx on public.monthly_releases (course_id);
create index monthly_releases_live_at_idx on public.monthly_releases (live_at);
create index release_contents_release_id_idx on public.release_contents (monthly_release_id);
create index release_communications_status_idx on public.release_communications (status);

create trigger monthly_releases_set_updated_at
  before update on public.monthly_releases
  for each row execute function public.set_updated_at();

create trigger release_contents_set_updated_at
  before update on public.release_contents
  for each row execute function public.set_updated_at();

create trigger release_communication_rules_set_updated_at
  before update on public.release_communication_rules
  for each row execute function public.set_updated_at();

create trigger release_communications_set_updated_at
  before update on public.release_communications
  for each row execute function public.set_updated_at();

alter table public.monthly_releases enable row level security;
alter table public.release_contents enable row level security;
alter table public.release_communication_rules enable row level security;
alter table public.release_communications enable row level security;

create policy "staff_monthly_releases_all"
  on public.monthly_releases for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_release_contents_all"
  on public.release_contents for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_release_communication_rules_all"
  on public.release_communication_rules for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin']::public.app_role[]));

create policy "staff_release_communications_all"
  on public.release_communications for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

insert into public.release_communication_rules (
  communication_type,
  days_before_live,
  enabled
) values
  ('theme_announcement', 21, true),
  ('syllabus_announcement', 14, true),
  ('live_invitation', 7, true),
  ('recording_available', null, true);
