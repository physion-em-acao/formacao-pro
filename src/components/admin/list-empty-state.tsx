import type { LucideIcon } from "lucide-react";
import { Inbox, Search } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

export interface ListEmptyAction {
  href: string;
  label: string;
}

/** Estado vazio já resolvido que as páginas repassam às tabelas/listas mobile. */
export interface ListEmptyConfig {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
}

/** Escolhe entre o vazio "sem resultado no filtro" e o vazio "sem dados ainda". */
export function buildListEmpty({
  filtered,
  clearHref,
  icon,
  filteredTitle,
  emptyTitle,
  emptyMessage,
  emptyAction,
}: {
  filtered: boolean;
  clearHref: string;
  icon: LucideIcon;
  filteredTitle: string;
  emptyTitle: string;
  emptyMessage: string;
  emptyAction: ListEmptyAction;
}): ListEmptyConfig {
  if (filtered) {
    return {
      title: filteredTitle,
      message:
        "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros.",
      icon,
      action: { href: clearHref, label: "Limpar filtros" },
    };
  }
  return { title: emptyTitle, message: emptyMessage, icon, action: emptyAction };
}

interface ListEmptyStateProps {
  /** Título curto. Padrão muda se houver filtro ativo. */
  title?: string;
  /** Texto de apoio (o que está vazio / o que fazer). */
  message: string;
  icon?: LucideIcon;
  action?: ListEmptyAction;
  className?: string;
  compact?: boolean;
}

function resolveDefaults(action?: ListEmptyAction) {
  const isFiltered = action?.label.toLowerCase().includes("limpar");
  return {
    isFiltered,
    title: isFiltered ? "Nenhum resultado" : "Sem informações",
    icon: isFiltered ? Search : Inbox,
  };
}

/** Empty state do DS: ícone + título + apoio + CTA opcional. */
export function ListEmptyState({
  title,
  message,
  icon,
  action,
  className,
  compact = false,
}: ListEmptyStateProps) {
  const defaults = resolveDefaults(action);
  const Icon = icon ?? defaults.icon;
  const heading = title ?? defaults.title;

  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "gap-3 px-3 py-8 sm:px-4" : "gap-4 px-4 py-12 sm:py-14",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex items-center justify-center rounded-2xl border border-border-subtle bg-surface text-muted-foreground shadow-mark-inset",
          compact ? "size-12" : "size-14",
        )}
      >
        <Icon
          size={compact ? ICON_SIZE.lg : 24}
          strokeWidth={ICON_STROKE}
          absoluteStrokeWidth
        />
      </span>

      <div className="max-w-sm space-y-1.5">
        <p
          className={cn(
            "font-semibold tracking-tight text-foreground",
            compact ? "text-sm" : "text-base",
          )}
        >
          {heading}
        </p>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>

      {action ? (
        <Button
          variant={defaults.isFiltered ? "secondary" : "default"}
          className="mt-1 h-11 w-full max-w-xs sm:h-10 sm:w-auto"
          render={<Link href={action.href} />}
        >
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
