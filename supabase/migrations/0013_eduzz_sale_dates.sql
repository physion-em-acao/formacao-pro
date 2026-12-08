-- Datas da fatura Eduzz (espelho do painel MyEduzz).

alter table public.eduzz_sales
  add column if not exists sale_created_at timestamptz,
  add column if not exists credit_at timestamptz,
  add column if not exists due_at timestamptz;

comment on column public.eduzz_sales.sale_created_at is 'createdAt da fatura na Eduzz';
comment on column public.eduzz_sales.credit_at is 'creditDate da fatura na Eduzz';
comment on column public.eduzz_sales.due_at is 'dueDate (vencimento) da fatura na Eduzz';

create index if not exists eduzz_sales_credit_at_idx
  on public.eduzz_sales (credit_at desc);

create index if not exists eduzz_sales_due_at_idx
  on public.eduzz_sales (due_at desc);
