-- Etapa 2 — Cadastros: alunos, cursos e matrículas.

create type public.student_status as enum ('active', 'inactive');

create type public.enrollment_status as enum (
  'pending',
  'active',
  'cancelled',
  'completed',
  'expired'
);

create table public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  status public.student_status not null default 'active',
  email_opt_in boolean not null default true,
  whatsapp_opt_in boolean not null default false,
  unsubscribed_at timestamptz,
  email_bounced_at timestamptz,
  eduzz_buyer_id text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_email_unique unique (email),
  constraint students_eduzz_buyer_id_unique unique (eduzz_buyer_id)
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null,
  description text,
  is_active boolean not null default true,
  eduzz_product_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint courses_slug_unique unique (slug),
  constraint courses_eduzz_product_id_unique unique (eduzz_product_id)
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  status public.enrollment_status not null default 'pending',
  enrolled_at timestamptz not null default now(),
  expires_at timestamptz,
  cancelled_at timestamptz,
  eduzz_transaction_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enrollments_student_course_unique unique (student_id, course_id),
  constraint enrollments_eduzz_transaction_id_unique unique (eduzz_transaction_id)
);

create index students_status_idx on public.students (status);
create index students_email_idx on public.students (email);
create index courses_is_active_idx on public.courses (is_active);
create index enrollments_course_id_idx on public.enrollments (course_id);
create index enrollments_student_id_idx on public.enrollments (student_id);
create index enrollments_status_idx on public.enrollments (status);

create trigger students_set_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

create trigger enrollments_set_updated_at
  before update on public.enrollments
  for each row execute function public.set_updated_at();

alter table public.students enable row level security;
alter table public.courses enable row level security;
alter table public.enrollments enable row level security;

create policy "staff_students_all"
  on public.students for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_courses_all"
  on public.courses for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_enrollments_all"
  on public.enrollments for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));
