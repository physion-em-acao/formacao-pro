import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

import {
  ListEmptyState,
  type ListEmptyAction,
} from "@/components/admin/list-empty-state";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface ListMobileListProps {
  children: React.ReactNode;
  className?: string;
}

/** Lista espaçada de cards — evita o visual de tabela com divisórias. */
export function ListMobileList({ children, className }: ListMobileListProps) {
  return (
    <div className={cn("flex flex-col gap-2.5 p-3 sm:p-4", className)}>
      {children}
    </div>
  );
}

interface ListMobileCardProps {
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  href: string;
  actionLabel?: string;
  external?: boolean;
  className?: string;
}

export function ListMobileCard({
  title,
  subtitle,
  meta,
  href,
  actionLabel = "Detalhe",
  external = false,
  className,
}: ListMobileCardProps) {
  return (
    <article
      className={cn(
        "rounded-2xl border border-border-subtle/70 bg-surface-elevated/50 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]",
        "transition-[background-color,border-color,transform] duration-200",
        "hover:border-border-subtle hover:bg-surface-hover/35",
        "active:scale-[0.992] active:bg-surface-hover/50",
        className,
      )}
    >
      <Link
        href={href}
        aria-label={`${actionLabel}: ${title}`}
        className="flex min-h-14 items-start gap-3 px-3.5 py-3.5"
        {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="space-y-0.5">
            <h3 className="truncate text-[0.9375rem] font-medium leading-snug tracking-tight text-foreground">
              {title}
            </h3>
            {subtitle ? (
              <p className="truncate text-sm leading-snug text-muted-foreground">
                {subtitle}
              </p>
            ) : null}
          </div>
          {meta ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {meta}
            </div>
          ) : null}
        </div>

        <span
          className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
          aria-hidden
        >
          <ChevronRight
            size={ICON_SIZE.sm}
            strokeWidth={ICON_STROKE}
            absoluteStrokeWidth
          />
        </span>
      </Link>
    </article>
  );
}

interface ListMobileEmptyProps {
  message: string;
  title?: string;
  icon?: LucideIcon;
  action?: ListEmptyAction;
}

export function ListMobileEmpty({
  message,
  title,
  icon,
  action,
}: ListMobileEmptyProps) {
  return (
    <div className="p-3 sm:p-4">
      <ListEmptyState
        title={title}
        message={message}
        icon={icon}
        action={action}
        compact
      />
    </div>
  );
}
