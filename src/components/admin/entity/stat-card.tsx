import type { LucideIcon } from "lucide-react";

import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type StatTone = "default" | "success" | "warning" | "danger" | "info" | "neutral";

const TONE_ICON: Record<StatTone, string> = {
  default: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success-foreground",
  warning: "bg-warning-soft text-warning-foreground",
  danger: "bg-destructive-soft text-destructive",
  info: "bg-info-soft text-info-foreground",
  neutral: "bg-muted/60 text-muted-foreground",
};

/** Número-chave com ícone, rótulo e linha de apoio — usado nas faixas de situação. */
export function StatCard({
  icon: Icon,
  tone = "default",
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  tone?: StatTone;
  label: string;
  value: string | number;
  hint?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-border-subtle bg-card p-4 shadow-panel">
      <span
        aria-hidden
        className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", TONE_ICON[tone])}
      >
        <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      </span>
      <div className="min-w-0">
        <p className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1 text-lg leading-tight font-semibold tabular-nums tracking-tight text-balance break-words text-foreground">
          {value}
        </p>
        {hint ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p> : null}
      </div>
    </div>
  );
}

export function StatGrid({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="@container mb-6">
      <section
        aria-label={label}
        className="grid grid-cols-1 gap-3 @md:grid-cols-2 @4xl:grid-cols-4"
      >
        {children}
      </section>
    </div>
  );
}
