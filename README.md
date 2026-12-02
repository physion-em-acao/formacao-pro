# Formação Pro

Sistema administrativo da Formação Pro: alunos, cursos, matrículas, lançamentos
mensais, gravações e comunicações. A Eduzz sincroniza matrículas; o Mailchimp é
a plataforma oficial de e-mail (envio manual).

## Stack

- Next.js 16 (App Router, Cache Components) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui
- Supabase (PostgreSQL, Auth, RLS)
- Zod + React Hook Form
- Vitest (testes de domínio)

## Setup local

```bash
npm install
cp .env.example .env.local
npm run dev
```

No PowerShell, se `npm` for bloqueado pela Execution Policy:

```powershell
npm.cmd run dev
# ou
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### Banco de dados

Aplique as migrations em ordem (SQL Editor ou CLI):

1. `supabase/migrations/0001_foundation.sql`
2. `supabase/migrations/0002_records.sql`
3. `supabase/migrations/0003_eduzz.sql`
4. `supabase/migrations/0004_monthly_releases.sql`
5. `supabase/migrations/0005_campaigns.sql`

Crie o primeiro admin em Authentication > Users e libere o perfil:

```sql
insert into public.profiles (id, email, full_name, role)
select id, email, 'Nome do Administrador', 'owner'
from auth.users
where email = 'seu-email@exemplo.com';
```

## Variáveis de ambiente

| Variável | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Obrigatória |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Obrigatória |
| `SUPABASE_SERVICE_ROLE_KEY` | Webhooks Eduzz |
| `EDUZZ_WEBHOOK_SECRET` | Habilita `/api/webhooks/eduzz` |
| `MAILCHIMP_API_KEY` | Rascunhos/sync Mailchimp |
| `MAILCHIMP_SERVER_PREFIX` | Opcional (lido do sufixo da key) |

Sem credenciais de integração, o app funciona localmente; chamadas externas falham de forma explícita (sem IDs inventados).

## Scripts

- `npm run dev` / `build` / `start`
- `npm run lint` / `typecheck`
- `npm test` — testes de permissões e reagendamento

## Módulos

- Cadastros: `/admin/alunos`, `/admin/cursos`, `/admin/matriculas`
- Lançamentos: `/admin/lancamentos`, `/admin/conteudos`, `/admin/configuracoes`
- Campanhas: `/admin/templates`, `/admin/campanhas` (envio manual no Mailchimp)
- Integrações: `/admin/integracoes`
- Webhook: `POST /api/webhooks/eduzz` (503 sem secret)

## Limitações atuais

- Validação de assinatura Eduzz aguarda documentação oficial confirmada.
- WhatsApp: apenas contrato tipado (provedor não definido).
- Sem envio automático de e-mail.
- Gestão de usuários admin ainda via SQL.
