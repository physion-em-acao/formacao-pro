-- Gestão de usuários staff: owner e admin podem inserir/atualizar/remover profiles.

drop policy if exists "profiles_insert_owner" on public.profiles;
drop policy if exists "profiles_update_owner" on public.profiles;
drop policy if exists "profiles_delete_owner" on public.profiles;

create policy "profiles_insert_managers"
  on public.profiles for insert
  to authenticated
  with check (public.has_any_role(array['owner', 'admin']::public.app_role[]));

create policy "profiles_update_managers"
  on public.profiles for update
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin']::public.app_role[]));

create policy "profiles_delete_managers"
  on public.profiles for delete
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]));
