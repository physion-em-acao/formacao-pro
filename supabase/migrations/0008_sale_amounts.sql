-- Valor da venda Eduzz nas matrículas (para métricas de receita no dashboard).

alter table public.enrollments
  add column if not exists sale_amount_cents integer,
  add column if not exists sale_currency text not null default 'BRL';

comment on column public.enrollments.sale_amount_cents is
  'Valor total da venda Eduzz em centavos (total.value).';
comment on column public.enrollments.sale_currency is
  'Moeda da venda Eduzz (ex.: BRL).';

create index if not exists enrollments_enrolled_at_idx
  on public.enrollments (enrolled_at desc);
