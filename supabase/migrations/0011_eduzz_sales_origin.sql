-- Origem da venda (UTM / afiliado) para analytics no dashboard.

alter table public.eduzz_sales
  add column if not exists utm_source text,
  add column if not exists utm_medium text,
  add column if not exists utm_campaign text,
  add column if not exists affiliate_id text,
  add column if not exists affiliate_name text,
  add column if not exists origin_label text;

update public.eduzz_sales
set origin_label = 'Direto'
where origin_label is null;

alter table public.eduzz_sales
  alter column origin_label set default 'Direto';

alter table public.eduzz_sales
  alter column origin_label set not null;

create index if not exists eduzz_sales_origin_label_idx
  on public.eduzz_sales (origin_label);

create index if not exists eduzz_sales_utm_source_idx
  on public.eduzz_sales (utm_source);
