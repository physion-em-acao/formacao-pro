import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";

import {
  ListEmptyState,
  type ListEmptyAction,
} from "@/components/admin/list-empty-state";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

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
      className={cn("border-b border-border-subtle last:border-b-0", className)}
    >
      <Link
        href={href}
        className="flex min-h-14 items-center gap-3 px-3 py-3.5 transition-colors hover:bg-surface-hover/40 active:bg-surface-hover/60 sm:px-4"
        {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="truncate text-sm font-medium text-foreground">
            {title}
          </h3>
          {subtitle ? (
            <p className="break-all text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
          {meta ? (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">{meta}</div>
          ) : null}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
          {actionLabel}
          <ChevronRight
            size={ICON_SIZE.sm}
            strokeWidth={ICON_STROKE}
            absoluteStrokeWidth
            aria-hidden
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
    <ListEmptyState
      title={title}
      message={message}
      icon={icon}
      action={action}
      compact
    />
  );
}
