-- Etapa 1 — Fundação: identidade administrativa, papéis e auditoria.
-- Tabelas de domínio (alunos, cursos, matrículas, lançamentos, campanhas)
-- entram nas migrations das etapas seguintes.

create type public.app_role as enum ('owner', 'admin', 'operator');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Perfis administrativos. Um usuário do Supabase Auth só acessa o painel
-- se tiver um perfil ativo aqui; não há criação automática de perfil.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.app_role not null default 'operator',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- security definer evita recursão de RLS ao consultar profiles dentro das policies.
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid()
    and p.is_active;
$$;

create or replace function public.has_any_role(roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = any (roles), false);
$$;

revoke execute on function public.current_app_role() from public, anon;
revoke execute on function public.has_any_role(public.app_role[]) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.has_any_role(public.app_role[]) to authenticated;

-- Auditoria append-only: sem policies de update/delete.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

alter table public.profiles enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles_select_staff"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[])
  );

create policy "profiles_insert_owner"
  on public.profiles for insert
  to authenticated
  with check (public.has_any_role(array['owner']::public.app_role[]));

create policy "profiles_update_owner"
  on public.profiles for update
  to authenticated
  using (public.has_any_role(array['owner']::public.app_role[]))
  with check (public.has_any_role(array['owner']::public.app_role[]));

create policy "profiles_delete_owner"
  on public.profiles for delete
  to authenticated
  using (public.has_any_role(array['owner']::public.app_role[]));

create policy "audit_logs_insert_staff"
  on public.audit_logs for insert
  to authenticated
  with check (
    actor_id = auth.uid()
    and public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[])
  );

create policy "audit_logs_select_admins"
  on public.audit_logs for select
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]));
