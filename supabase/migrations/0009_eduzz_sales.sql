-- Ledger de vendas Eduzz (1 linha por sale/invoice).
-- Separado de enrollments para não colapsar cobranças recorrentes do mesmo aluno/curso.

create table if not exists public.eduzz_sales (
  id uuid primary key default gen_random_uuid(),
  eduzz_sale_id text not null,
  course_id uuid references public.courses (id) on delete set null,
  student_id uuid references public.students (id) on delete set null,
  enrollment_id uuid references public.enrollments (id) on delete set null,
  status text not null,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'BRL',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint eduzz_sales_eduzz_sale_id_unique unique (eduzz_sale_id)
);

comment on table public.eduzz_sales is
  'Vendas/faturas Eduzz para métricas de receita (uma por eduzz_sale_id).';

create index if not exists eduzz_sales_paid_at_idx
  on public.eduzz_sales (paid_at desc);

create index if not exists eduzz_sales_status_idx
  on public.eduzz_sales (status);

create index if not exists eduzz_sales_course_id_idx
  on public.eduzz_sales (course_id);

create trigger eduzz_sales_set_updated_at
  before update on public.eduzz_sales
  for each row execute function public.set_updated_at();

alter table public.eduzz_sales enable row level security;

create policy "staff_eduzz_sales_all"
  on public.eduzz_sales for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));
