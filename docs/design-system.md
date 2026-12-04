# Formação PRO — Design System

Documento operacional para UI/UX do produto, derivado dos princípios e fundamentos do [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) via [apple-design-skill](https://github.com/dickwu/apple-design-skill), traduzidos para o contexto deste projeto: **app web admin (desktop-first)** em Next.js + React + Tailwind + shadcn/Base UI.

> Escopo HIG aplicável: princípios + foundations (acessibilidade, cor, tipografia, layout, writing, motion, branding). Convenções exclusivas de iOS/macOS nativos (menu bar, Liquid Glass de sistema, SF Symbols) **não** são obrigatórias — apenas os princípios por trás delas.

---

## 1. Contexto do produto

| Dimensão | Definição |
| --- | --- |
| Produto | Formação PRO — painel administrativo de formação, cursos, lançamentos, campanhas e integrações |
| Audiência | Operadores internos (admin, staff) em desktop e tablet; uso frequente e orientado a tarefa |
| Plataforma | Web responsiva (desktop-first, mobile com shell + drawer) |
| Stack visual | Tokens em `src/app/globals.css`, componentes em `src/components/ui/*` e padrões admin em `src/components/admin/*` |
| Tese visual | **Dark Premium** — interface escura, dourado como assinatura, densidade controlada, zero ruído decorativo |

**Assinatura (signature element):** o ouro `#c99a20` em ações primárias, foco e status-chave, sobre superfícies quase-pretas — não em fundos extensos nem em “hero numbers”.

**O que evitar (looks genéricos):** cream + serif + terracotta; near-black + accent ácido; broadsheet de regras finas e zero radius; purple-on-white / glow / pills excessivos.

---

## 2. Princípios de design (filtro primeiro)

Use os oito princípios da Apple (reintroduzidos em 2026) como filtro antes de qualquer guideline pontual.

| Princípio | Pergunta no Formação PRO | Como aplicar |
| --- | --- | --- |
| **Purpose** | Qual é o único trabalho desta tela? | Uma página = um job. Header com título + descrição curta; ações no header ou no footer do form |
| **Agency** | Dá para explorar, filtrar e desfazer? | Filtros, paginação, Escape fecha drawer; confirmação só em destrutivo irreversível |
| **Responsibility** | Dados e permissões são claros? | Mensagens de “sem permissão”, erros de integração honestos, sem jargão interno |
| **Familiarity** | Padrões se repetem? | Mesma sidebar, mesmos `PageHeader`, `Button`, `formSurfaceClassName` em todas as rotas admin |
| **Flexibility** | Funciona em compact e regular? | Sidebar colapsável / drawer mobile; grids que empilham; alvos de toque ≥ 44px no mobile |
| **Simplicity** | Cada elemento mereceu ficar? | Sem cards decorativos; gold só onde comunica ação/status; progressive disclosure em filtros |
| **Craft** | Espaçamento, alinhamento e copy estão acabados? | Tokens, radius 2xl, stroke Lucide 1.5, focus ring visível |
| **Delight** | Há caráter sem atrapalhar a tarefa? | Marca (bolt + wordmark), ouro contido, motion curto — nunca decoração por decoração |

---

## 3. Fundação — Cor

### 3.1 Paleta de marca (fonte da verdade: `globals.css`)

| Token | Hex / valor | Papel |
| --- | --- | --- |
| `--bg-primary` | `#0b0b0d` | Canvas da aplicação |
| `--bg-secondary` | `#101012` | Alternativa de fundo |
| `--sidebar-bg` | `#171719` | Navegação |
| `--surface` | `#19191c` | Campos / superfície base |
| `--surface-elevated` | `#202023` | Popovers, secondary |
| `--surface-hover` | `#27272b` | Hover / muted |
| `--accent-primary` | `#c99a20` | Primário, ring, chart-1 |
| `--accent-primary-hover` | `#d6a62b` | Hover do primário |
| `--accent-primary-light` | `#e6b943` | Links inline |
| `--accent-primary-soft` | `rgba(201,154,32,0.14)` | Fundo suave de destaque |
| `--accent-text-on-gold` | `#0b0b0d` | Texto sobre botão dourado |
| `--text-primary` | `#f4f4f5` | Conteúdo principal |
| `--text-secondary` | `#929296` | Descrições, muted |
| `--text-tertiary` | `#6d6d73` | Terciário |
| `--text-disabled` | `#55555a` | Desabilitado |
| `--border-default` | `#29292d` | Bordas padrão |
| `--border-subtle` | `#222225` | Separadores leves |
| `--success` | `#6f9b68` | Sucesso |
| `--warning` | `#d6a62b` | Atenção |
| `--danger` | `#d46a6a` | Erro / destrutivo |
| `--info` | `#7599c8` | Informativo |

### 3.2 Regras de uso

1. **Uma cor = um significado.** Ouro = ação primária / foco / ênfase de marca. Verde/âmbar/vermelho/azul = status. Não reaproveitar ouro para “erro”.
2. **Sempre tokens semânticos** (`bg-primary`, `text-muted-foreground`, `border-border`) — nunca hex soltos em componentes novos (exceto marca pontual documentada, ex. mark `#0a0a0c`).
3. **Contraste (piso WCAG AA / HIG):** texto ≤ 17pt → **4.5:1**; texto ≥ 18pt ou bold → **3:1**. Validar `text-secondary` (#929296) sobre `#0b0b0d` / `#19191c` antes de usar em corpo longo.
4. **Nunca transmitir só por cor.** Status = cor + label/ícone (`Badge`, texto).
5. **Soft variants** (`*-soft`) para fundos de alerta/badge; texto de status usa `*-foreground` correspondente.

### 3.3 Mapeamento shadcn

| Semântico | Token de marca |
| --- | --- |
| `background` / `foreground` | `bg-primary` / `text-primary` |
| `card` | `surface` |
| `primary` | `accent-primary` |
| `destructive` | `danger` |
| `muted` / `muted-foreground` | `surface-hover` / `text-secondary` |
| `sidebar` | `sidebar-bg` |
| `ring` | `accent-primary` |

---

## 4. Fundação — Tipografia

| Papel | Uso | Diretriz |
| --- | --- | --- |
| Sans (`--font-geist-sans`) | UI, navegação, formulários | Hierarquia por peso e tamanho, não por família extra |
| Mono (`--font-geist-mono`) | IDs, códigos, dados técnicos | Uso pontual |
| Heading | Herda sans | `PageHeader` ≈ 1.625–1.75rem, `font-semibold`, `tracking-tight` |

### Escala operacional

| Nível | Tamanho | Peso | Onde |
| --- | --- | --- | --- |
| Page title | 1.625rem → 1.75rem (md+) | 600 | `PageHeader` |
| Section | ~1.125–1.25rem | 600 | Títulos de painel |
| Body / control | `text-sm` (~14px) | 400–500 | Botões, inputs, tabelas |
| Caption | `text-xs` (~12px) | 400 | Meta, hints — evitar thin |
| Wordmark | ~0.95–1.05rem | 600 / 700 em “PRO” | Logo |

### Regras

- Piso web desktop alinhado ao HIG macOS: corpo legível ≥ **13px**; evitar texto fino em tamanhos pequenos.
- Preferir `text-muted-foreground` a cinzas hardcoded.
- Controles e navegação usam tipografia de sistema do produto (Geist); personalidade da marca vive no wordmark e no ouro, não em display serif genérico.

---

## 5. Fundação — Layout e espaçamento

### 5.1 Shell

```
┌──────────┬─────────────────────────────┐
│ Sidebar  │  PageHeader (title + actions)│
│ (nav)    │  Conteúdo (lists / forms)   │
│          │                             │
└──────────┴─────────────────────────────┘
```

- **Desktop (regular):** shell `h-dvh` + `overflow-hidden`; sidebar fixa na coluna; só o `main` rola (`overflow-y-auto`).
- **Mobile (compact):** header no topo + drawer overlay; fechar com overlay, Escape e mudança de rota; conteúdo no `main` com scroll.
- Layout por **espaço disponível** (breakpoints Tailwind), não por “é iPhone/é Mac”.

### 5.2 Hierarquia visual

1. Conteúdo mais importante no topo / leading.
2. Alinhamento consistente; indentação = subordinação.
3. Agrupar com espaço negativo, borda sutil ou superfície — não com cards empilhados sem necessidade.
4. Progressive disclosure: filtros e ações secundárias recolhidas quando possível.

### 5.3 Densidade e radius

| Token | Valor efetivo | Uso |
| --- | --- | --- |
| `--radius` | `1rem` | Base |
| Controles | `rounded-2xl` | Botões, inputs, selects |
| Painéis | `rounded-2xl` | Forms, cards funcionais |
| Ícones pequenos | `rounded-xl` | Botões xs / icon-xs |

Espaçamento típico: `gap-3` / `gap-4` em headers e forms; `p-5` → `p-6` em superfícies de formulário (`formSurfaceClassName`).

### 5.4 Alvos de interação (acessibilidade)

| Contexto | Alvo |
| --- | --- |
| Mobile / touch | Default **44×44px** (`h-11`); mínimo 28×28 |
| Desktop / pointer | Default **40×40px** (`h-10`); mínimo 20×20 |
| Botões admin | `h-10` no desktop; `h-11` full-width no mobile (PageHeader, filtros, paginação) |

Espaçamento entre controles importa tanto quanto o tamanho (evitar “cluster” clicável).

### 5.5 Elevação (sombras)

Tokens em `globals.css` — **não** usar `shadow-[…]` com rgba solto nos componentes:

| Token | Uso |
| --- | --- |
| `--shadow-form` / `shadow-form` | Formulários |
| `--shadow-panel` / `shadow-panel` | `DataPanel` |
| `--shadow-card` / `shadow-card` | `Card` |
| `--shadow-popover` / `shadow-popover` | Select popover |
| `--shadow-dialog` / `shadow-dialog` | Dialog |
| `--shadow-tooltip` | Tooltips de charts (`var(--shadow-tooltip)`) |
| `--shadow-avatar` / `shadow-avatar` | Avatar sidebar |
| `--shadow-nav-active` / `shadow-nav-active` | Item ativo da nav |
| `--shadow-mark-inset` / `shadow-mark-inset` | Mark da logo |

Também: `--mark-bg` / `bg-mark`, `--chart-bar-muted` / `var(--chart-bar-muted)`.

---

## 6. Ícones

| Constante | Valor | Arquivo |
| --- | --- | --- |
| `ICON_STROKE` | `1.5` | `src/lib/icons.ts` + `.lucide` em `globals.css` |
| `ICON_SIZE.xs–lg` | 12 / 16 / 18 / 20 | Mesmo arquivo |

- Uma família: **Lucide**.
- Ícone-only **exige** `aria-label` (ex. menu do shell).
- Peso do traço alinhado ao texto adjacente; não misturar filled/outline sem motivo.

---

## 7. Componentes e padrões

### 7.1 Navegação

| Padrão Apple (HIG) | Equivalente Formação PRO |
| --- | --- |
| Sidebar / split view | `AdminShell` + `AdminSidebar` / `SidebarNav` |
| Toolbar actions | `PageHeader` `actions` |
| Sheet / modal | `Dialog` (Base UI) — uma tarefa curta, saída óbvia |
| Settings | Grupo **Sistema** → `/admin/usuarios`, `/admin/configuracoes` |

Regras:

- Sidebar em **mesas de trabalho** (`adminNavGroups`): Início (Dashboard) + accordion Gerenciamento / Operação / Comunicação / Sistema.
- No máximo dois níveis; grupo ativo abre sozinho; rail colapsado mostra só ícones dos destinos.
- Item ativo sempre visível; ações destrutivas (Sair) no rodapé.

### 7.2 Botões (`Button`)

| Variant | Quando |
| --- | --- |
| `default` (ouro) | Ação primária da tela/fluxo (Salvar, Criar, Publicar) |
| `outline` / `secondary` | Secundárias |
| `ghost` | Terciárias / toolbar leve |
| `destructive` | Destrutivo (preferir confirmação se irreversível) |
| `link` | Navegação textual |

- Label descreve o resultado: **“Salvar alterações”**, não “Submit”.
- Uma primária por região de decisão.
- Focus: `ring-3` + `ring-ring/40` — nunca remover outline sem substituto.

### 7.3 Formulários

- Superfície: `formSurfaceClassName` (`src/components/admin/form-styles.ts`).
- Grid 1 → 2 colunas; campos largos com `formFullWidthClassName`.
- Ações: `formActionsClassName` / `FormFooterActions` alinhadas ao fim.
- Validação dinâmica (Zod + RHF); erros no campo + mensagem acionável.
- Preferir `Select` / escolhas a digitação livre quando o domínio for fechado.
- Inputs: altura `h-10`, `rounded-2xl`, mesmo ring de foco dos botões.

### 7.4 Listas e dados

- Desktop: tabela (`Table`).
- Mobile: `ListMobileCard` — mesma informação, layout empilhado.
- Filtros: `ListFilters`; paginação: `ListPagination`.
- Empty state: `ListEmptyState` com ícone contextual, título (“Sem informações” / “Nenhum resultado”), texto de apoio e CTA (`Limpar filtros` ou criar).
- Loading: skeleton (`PageSkeleton`) imediato; progresso determinado quando soubermos o total.

### 7.5 Feedback

| Tipo | Componente | Uso |
| --- | --- | --- |
| Inline / página | `Alert` | Erros de fluxo, sem acesso |
| Status discreto | `Badge` + cor semântica | Estados de matrícula, campanha etc. |
| Modal | `Dialog` | Confirmação destrutiva, tarefa focada |

- Alertas raros; não usar modal para feedback rotineiro.
- Destrutivo irreversível → aviso + Cancelar explícito.

### 7.6 Cards e métricas

- Card só quando for **contêiner de interação** ou agrupamento funcional (`MetricCard`, formulário).
- Se remover borda/sombra/fundo não prejudica entendimento, não é card — é layout.
- Charts (`recharts`): cor + legenda/label; série não depende só do ouro/verde.

### 7.7 Marca

- `FormacaoProLogo`: bolt mark + wordmark “Formação **PRO**”.
- Logo não se repete como decoração dentro do conteúdo.
- Ouro reservado a ações primárias, foco e ênfase pontual — branding defere ao conteúdo operacional.

---

## 8. Interação

1. **Feedback na interface**, não em alertas genéricos.
2. **Loading:** algo aparece imediatamente (skeleton); usuário pode continuar quando fizer sentido.
3. **Modalidade:** uma tarefa curta; Escape / cancelar sempre disponíveis.
4. **Hover + focus** em tudo que é clicável no desktop.
5. **Reduced motion:** respeitado globalmente em `globals.css` (`prefers-reduced-motion`).
6. Motion: curto (`duration-200`), cancelável, sem bounce excessivo; drawer/sidebar usam transição de transform/opacity.

---

## 9. Conteúdo e escrita (pt-BR)

| Faça | Evite |
| --- | --- |
| “Salvar alterações”, “Criar aluno” | “Submit”, “OK”, “Clique aqui” |
| Erro: o que falhou + como corrigir | “Algo deu errado” sem próximo passo |
| Empty: convite à ação | “Nenhum dado” sem CTA |
| Nomes do domínio do usuário (aluno, curso, lançamento) | Nomes de tabela/API na UI |
| Sentence case consistente em botões/labels pt-BR | Misturar Title Case inglês com pt sem padrão |

Tom: profissional, direto, premium — sem emoji e sem microcopy “engraçadinho” que atrase a tarefa.

---

## 10. Acessibilidade (piso obrigatório)

Checklist mínimo (falhas = **Critical**):

- [ ] Contraste AA nos pares texto/fundo usados
- [ ] Controles com tamanho mínimo adequado ao input (touch vs pointer)
- [ ] Ícone-only com nome acessível
- [ ] Foco de teclado visível; ordem de tab lógica em forms
- [ ] Estado/erro não só por cor
- [ ] `prefers-reduced-motion` respeitado
- [ ] Drawer/modais: foco preso de forma sensata, Escape fecha
- [ ] Labels associados a inputs (htmlFor / aria)

---

## 11. Mapa de implementação

| Camada | Onde |
| --- | --- |
| Tokens CSS | `src/app/globals.css` |
| Botão, input, dialog, etc. | `src/components/ui/*` |
| Shell, header, listas, forms admin | `src/components/admin/*` |
| Logo | `src/components/brand/formacao-pro-logo.tsx` |
| Ícones | `src/lib/icons.ts` |
| Classes de form | `src/components/admin/form-styles.ts` |
| Nav | `src/config/navigation.ts` |

**Regra de contribuição:** novos padrões começam em tokens + componentes existentes; só extrair novo componente quando o mesmo bloco aparecer ≥ 2–3 vezes.

---

## 12. Checklist de review (lentes)

Ao revisar uma tela ou PR de UI, nesta ordem:

1. **Acessibilidade** — contraste, alvos, labels, teclado, motion  
2. **Convenções do produto** — shell, header, botões, forms, empty/loading  
3. **Craft visual** — tokens, hierarquia, assinatura ouro, sem look genérico  
4. **Interação** — feedback, modalidade, destrutivos, loading  
5. **Writing** — labels, erros, empty states em pt-BR  

Formato de finding sugerido (da skill):

- **What:** problema (com números quando possível)  
- **Why:** princípio ou regra deste DS  
- **Fix:** mudança concreta (classe Tailwind / componente / token)

Severidade: Critical → High → Medium → Low. Sequência de correção: acessibilidade → convenções → craft → polish.

---

## 13. Tradução rápida HIG → web deste repo

| HIG / Apple | Formação PRO |
| --- | --- |
| Semantic colors | CSS variables + `@theme inline` |
| SF Symbols | Lucide (`ICON_STROKE` 1.5) |
| Sidebar + detail | `AdminShell` |
| Toolbar | `PageHeader` actions |
| Sheet / alert | `Dialog` / `Alert` |
| Dynamic Type | Zoom do browser + tipografia relativa; evitar truncar títulos críticos |
| Size classes | Breakpoints `sm` / `md` / `lg` |
| VoiceOver | ARIA + nomes acessíveis |
| Branding defers to content | Ouro só em primário/foco; conteúdo admin em primeiro plano |

---

## 14. Próximos passos sugeridos

1. Auditoria de contraste dos pares `text-secondary` / `text-tertiary` nas superfícies reais.  
2. Fluxo de criação de templates (hoje só edição de seeds) se o produto precisar de “Novo template”.  
3. Página interna `/admin` de “kitchen sink” opcional só em dev, se o time quiser validar componentes.  
4. Quando houver dúvida de UI, citar a seção deste documento + (se necessário) a página HIG correspondente na skill.

---

*Referências: [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) (`SKILL.md`, `design-principles.md`, `accessibility.md`, `color.md`, `typography.md`, `layout.md`, `cross-platform.md`) e tokens atuais do repositório Formação PRO.*
