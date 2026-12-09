import type { LucideIcon } from "lucide-react";
import { cloneElement, isValidElement, useId } from "react";

import { Label } from "@/components/ui/label";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

/** Cartão de seção — mesmo padrão visual dos painéis de detalhe. */
export function FormSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border-subtle bg-card shadow-panel">
      <header className="flex items-center gap-3 border-b border-border-subtle/70 px-5 py-4 sm:px-6">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </header>
      <div className="grid grid-cols-6 gap-x-4 gap-y-5 p-5 sm:p-6">{children}</div>
    </section>
  );
}

const SPAN = {
  1: "col-span-6 sm:col-span-1",
  2: "col-span-6 sm:col-span-2",
  3: "col-span-6 sm:col-span-3",
  4: "col-span-6 sm:col-span-4",
  6: "col-span-6",
} as const;

export type FieldSpan = keyof typeof SPAN;

export function fieldSpanClass(span: FieldSpan = 6): string {
  return SPAN[span];
}

/**
 * Rótulo + controle. O id aplicado ao controle filho é único por instância:
 * com cacheComponents a rota anterior fica oculta no DOM e ids fixos
 * (ex.: "status") ligariam o rótulo de uma tela ao campo de outra.
 */
export function Field({
  id,
  label,
  hint,
  error,
  span = 6,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  span?: FieldSpan;
  children: React.ReactElement<{ id?: string }>;
}) {
  const controlId = `${useId()}-${id}`;

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", SPAN[span])}>
      <Label htmlFor={controlId} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {isValidElement(children) ? cloneElement(children, { id: controlId }) : children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground/80">{hint}</p>
      ) : null}
    </div>
  );
}
