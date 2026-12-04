-- Receita Eduzz: apenas owner e admin leem/escrevem o ledger.

drop policy if exists "staff_eduzz_sales_all" on public.eduzz_sales;

create policy "managers_eduzz_sales_all"
  on public.eduzz_sales for all
  to authenticated
  using (public.has_any_role(array['owner', 'admin']::public.app_role[]))
  with check (public.has_any_role(array['owner', 'admin']::public.app_role[]));
