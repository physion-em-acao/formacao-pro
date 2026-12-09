-- Central de notificações: limpeza diária e atualização em tempo real.

-- 1) Limpeza: remove avisos já lidos criados há mais de 90 dias.
create extension if not exists pg_cron with schema pg_catalog;

create or replace function public.purge_read_notifications(
  older_than interval default interval '90 days'
)
returns integer
language sql
security definer
set search_path = public
as $$
  with deleted as (
    delete from public.notifications
    where read_at is not null
      and created_at < now() - older_than
    returning 1
  )
  select count(*)::integer from deleted;
$$;

comment on function public.purge_read_notifications(interval) is
  'Apaga notificações lidas mais antigas que o intervalo (padrão 90 dias).';

revoke all on function public.purge_read_notifications(interval)
  from public, anon, authenticated;

-- Todo dia às 06:15 UTC (03:15 em Brasília). Reagendar com o mesmo nome substitui o job.
select cron.schedule(
  'purge-read-notifications',
  '15 6 * * *',
  $$select public.purge_read_notifications()$$
);

-- 2) Realtime: o sino recebe inserções/leituras sem recarregar (RLS continua valendo).
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;
