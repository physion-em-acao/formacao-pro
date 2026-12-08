-- Perfil do aluno: CPF e endereço estruturado.

alter table public.students
  add column if not exists cpf text,
  add column if not exists address_street text,
  add column if not exists address_number text,
  add column if not exists address_complement text,
  add column if not exists address_neighborhood text,
  add column if not exists address_city text,
  add column if not exists address_state text,
  add column if not exists address_postal_code text;

comment on column public.students.cpf is 'CPF do aluno (somente dígitos ou formatado).';
comment on column public.students.address_postal_code is 'CEP';

create unique index if not exists students_cpf_unique
  on public.students (cpf)
  where cpf is not null and btrim(cpf) <> '';
