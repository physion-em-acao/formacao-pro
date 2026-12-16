-- Encurtador de URL próprio: /l/<slug> redireciona para destination_url.
-- Equipe gerencia os links pelo painel; o redirecionamento público usa
-- resolve_short_link (anon), que só devolve o destino e conta o clique.

create table if not exists public.short_links (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  destination_url text not null,
  title text not null,
  is_active boolean not null default true,
  clicks integer not null default 0,
  last_clicked_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint short_links_slug_unique unique (slug),
  constraint short_links_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint short_links_destination_http check (destination_url ~* '^https?://')
);

comment on table public.short_links is
  'Links curtos (/l/<slug>) com contagem de cliques.';

create trigger short_links_set_updated_at
  before update on public.short_links
  for each row execute function public.set_updated_at();

alter table public.short_links enable row level security;

create policy "staff_short_links_all"
  on public.short_links for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create or replace function public.resolve_short_link(p_slug text)
returns text
language sql
security definer
set search_path = public
as $$
  update public.short_links
  set clicks = clicks + 1,
      last_clicked_at = now()
  where slug = lower(p_slug)
    and is_active
  returning destination_url;
$$;

comment on function public.resolve_short_link(text) is
  'Retorna o destino de um link curto ativo e incrementa o contador de cliques.';

revoke all on function public.resolve_short_link(text) from public;
grant execute on function public.resolve_short_link(text) to anon, authenticated;
