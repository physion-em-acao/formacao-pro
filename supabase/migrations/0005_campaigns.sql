-- Etapa 5 — Templates e campanhas locais (Mailchimp oficial, envio manual).

create type public.campaign_status as enum (
  'planned',
  'draft_created',
  'awaiting_approval',
  'sent',
  'canceled',
  'error'
);

create table public.message_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  communication_type public.communication_type not null,
  subject text not null,
  html_body text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text not null,
  html_body text not null,
  status public.campaign_status not null default 'planned',
  release_communication_id uuid references public.release_communications (id) on delete set null,
  mailchimp_campaign_id text,
  mailchimp_web_id text,
  audience_tag text,
  approved_by uuid references public.profiles (id) on delete set null,
  approved_at timestamptz,
  sent_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.message_logs (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns (id) on delete set null,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.release_communications
  add constraint release_communications_campaign_id_fkey
  foreign key (campaign_id) references public.campaigns (id) on delete set null;

alter table public.release_communication_rules
  add constraint release_communication_rules_template_id_fkey
  foreign key (template_id) references public.message_templates (id) on delete set null;

create index campaigns_status_idx on public.campaigns (status);
create index message_templates_type_idx on public.message_templates (communication_type);

create trigger message_templates_set_updated_at
  before update on public.message_templates
  for each row execute function public.set_updated_at();

create trigger campaigns_set_updated_at
  before update on public.campaigns
  for each row execute function public.set_updated_at();

alter table public.message_templates enable row level security;
alter table public.campaigns enable row level security;
alter table public.message_logs enable row level security;

create policy "staff_message_templates_all"
  on public.message_templates for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_campaigns_all"
  on public.campaigns for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

create policy "staff_message_logs_select"
  on public.message_logs for select
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]));

create policy "staff_message_logs_insert"
  on public.message_logs for insert
  to authenticated
  with check (public.has_any_role(array['owner', 'admin', 'operator']::public.app_role[]));

insert into public.message_templates (name, communication_type, subject, html_body)
values
  (
    'Apresentação do tema',
    'theme_announcement',
    'Novidade no {{course_name}}: {{release_title}}',
    '<p>Olá, {{student_name}}!</p><p>Este mês no curso <strong>{{course_name}}</strong> vamos falar sobre <strong>{{release_title}}</strong>.</p><p>{{release_description}}</p>'
  ),
  (
    'Conteúdo programático',
    'syllabus_announcement',
    'O que vamos abordar: {{release_title}}',
    '<p>Olá, {{student_name}}!</p><p>Confira o conteúdo programático de <strong>{{release_title}}</strong>:</p><pre>{{release_syllabus}}</pre>'
  ),
  (
    'Convite para a live',
    'live_invitation',
    'Live {{release_title}} em {{live_date}} às {{live_time}}',
    '<p>Olá, {{student_name}}!</p><p>A live <strong>{{release_title}}</strong> com {{professor_name}} acontece em {{live_date}} às {{live_time}}.</p><p><a href="{{live_url}}">Acessar transmissão</a></p>'
  ),
  (
    'Gravação disponível',
    'recording_available',
    'Gravação disponível: {{release_title}}',
    '<p>Olá, {{student_name}}!</p><p>A gravação de <strong>{{release_title}}</strong> já está disponível.</p><p><a href="{{recording_url}}">Assistir gravação</a></p>'
  );
