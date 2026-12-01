# Formação Pro

Sistema administrativo da Formação Pro.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Supabase (auth + banco)
- Contratos tipados para Eduzz, Mailchimp e WhatsApp

## Pré-requisitos

- Node.js 20+ (LTS recomendado)
- Conta Supabase (para as próximas fases)

## Setup local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — sobe o build
- `npm run lint` — ESLint
- `npm run typecheck` — verificação TypeScript

## Estrutura principal

```text
src/
  app/(admin)/admin/     # área administrativa
  app/(auth)/login/      # entrada de autenticação
  app/api/webhooks/      # webhooks (Eduzz)
  components/admin/      # UI compartilhada do admin
  config/                # navegação e configs de app
  lib/env.ts             # validação de variáveis
  lib/supabase/          # clients browser/server/proxy
  lib/integrations/      # Eduzz, Mailchimp, WhatsApp
  types/                 # domínio e tipagem do banco
supabase/migrations/     # schema SQL inicial
```

## Observações

- Não versionar credenciais. Use `.env.local`.
- O schema em `supabase/migrations/0001_foundation.sql` ainda precisa ser aplicado no projeto Supabase.
- Autenticação completa, CRUDs e integrações reais entram nas fases seguintes.
