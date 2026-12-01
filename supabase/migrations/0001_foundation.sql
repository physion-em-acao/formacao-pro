-- Fundação do schema Formação Pro
-- Aplicar via Supabase SQL Editor ou CLI quando o projeto Supabase estiver pronto.

create extension if not exists "pgcrypto";

do $$
begin
  create type public.user_role as enum ('admin', 'staff', 'student');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.enrollment_status as enum (
    'active',
    'pending',
    'cancelled',
    'completed',
    'expired'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.campaign_status as enum (
    'draft',
    'pending_approval',
    'approved',
    'sent',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.live_event_status as enum (
    'scheduled',
    'live',
    'completed',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.recording_status as enum ('draft', 'published', 'archived');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.user_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text,
  eduzz_buyer_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  eduzz_product_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  status public.enrollment_status not null default 'pending',
  enrolled_at timestamptz not null default now(),
  expires_at timestamptz,
  eduzz_transaction_id text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create table if not exists public.live_calendars (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null unique references public.courses (id) on delete cascade,
  name text not null,
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.live_events (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references public.live_calendars (id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  meeting_url text,
  status public.live_event_status not null default 'scheduled',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  live_event_id uuid references public.live_events (id) on delete set null,
  title text not null,
  description text,
  media_url text not null,
  status public.recording_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text not null,
  preview_text text,
  html_body text not null,
  status public.campaign_status not null default 'draft',
  audience_tag text,
  approved_at timestamptz,
  approved_by uuid references public.profiles (id) on delete set null,
  sent_at timestamptz,
  mailchimp_campaign_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enrollments_course_id_idx on public.enrollments (course_id);
create index if not exists live_events_calendar_id_idx on public.live_events (calendar_id);
create index if not exists recordings_course_id_idx on public.recordings (course_id);
create index if not exists email_campaigns_status_idx on public.email_campaigns (status);

alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;
alter table public.live_calendars enable row level security;
alter table public.live_events enable row level security;
alter table public.recordings enable row level security;
alter table public.email_campaigns enable row level security;

-- Políticas restritivas iniciais: apenas usuários autenticados com role admin/staff.
-- Refine por módulo nas próximas fases.

create or replace function public.is_staff_or_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in ('admin', 'staff')
  );
$$;

drop policy if exists "staff_profiles_select" on public.profiles;
create policy "staff_profiles_select"
  on public.profiles for select
  to authenticated
  using (public.is_staff_or_admin() or id = auth.uid());

drop policy if exists "staff_students_all" on public.students;
create policy "staff_students_all"
  on public.students for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_courses_all" on public.courses;
create policy "staff_courses_all"
  on public.courses for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_enrollments_all" on public.enrollments;
create policy "staff_enrollments_all"
  on public.enrollments for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_live_calendars_all" on public.live_calendars;
create policy "staff_live_calendars_all"
  on public.live_calendars for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_live_events_all" on public.live_events;
create policy "staff_live_events_all"
  on public.live_events for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_recordings_all" on public.recordings;
create policy "staff_recordings_all"
  on public.recordings for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());

drop policy if exists "staff_email_campaigns_all" on public.email_campaigns;
create policy "staff_email_campaigns_all"
  on public.email_campaigns for all
  to authenticated
  using (public.is_staff_or_admin())
  with check (public.is_staff_or_admin());
