import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Ícone grande da entidade (curso, lançamento…) — par visual do avatar de pessoas. */
export function EntityIcon({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success-foreground ring-4 ring-card",
        className,
      )}
    >
      <Icon size={26} strokeWidth={1.75} absoluteStrokeWidth />
    </span>
  );
}

export function HeroGlow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-success-soft/60 via-success-soft/15 to-transparent"
    />
  );
}

export type EntityDetail = {
  label: string;
  value: React.ReactNode;
  /** Texto completo exibido ao passar o mouse quando o valor é truncado. */
  title?: string;
};

/** Topo padrão das telas de detalhe: identidade, selos, ações e dados-chave. */
export function EntityHero({
  leading,
  title,
  eyebrow,
  badges,
  actions,
  details,
}: {
  leading: React.ReactNode;
  title: string;
  /** Linha curta acima do título (ex.: curso do lançamento). */
  eyebrow?: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
  details?: EntityDetail[];
}) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-2xl border border-border-subtle bg-card shadow-panel">
      <HeroGlow />

      <div className="relative flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {leading}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="truncate text-xs font-medium text-muted-foreground">{eyebrow}</p>
            ) : null}
            <h1 className="text-balance break-words text-[1.5rem] leading-tight font-semibold tracking-tight text-foreground md:text-[1.75rem]">
              {title}
            </h1>
            {badges ? (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">{badges}</div>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {details && details.length > 0 ? (
        <dl className="relative grid gap-x-8 gap-y-4 border-t border-border-subtle/70 px-5 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {details.map((detail) => (
            <div key={detail.label} className="min-w-0">
              <dt className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                {detail.label}
              </dt>
              <dd className="mt-1 truncate text-sm text-foreground" title={detail.title}>
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
