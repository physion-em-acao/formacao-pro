import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import {
  ListEmptyState,
  type ListEmptyAction,
} from "@/components/admin/list-empty-state";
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
  actionLabel = "Editar",
  external = false,
  className,
}: ListMobileCardProps) {
  return (
    <article className={cn("border-b border-border-subtle last:border-b-0", className)}>
      <Link
        href={href}
        className="flex flex-col gap-2 px-3 py-3 transition-colors hover:bg-surface-hover/40 sm:px-4"
        {...(external ? { target: "_blank", rel: "noreferrer" } : undefined)}
      >
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-sm font-medium text-foreground">{title}</h3>
          {subtitle ? (
            <p className="break-all text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
          {meta ? (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">{meta}</div>
          ) : null}
        </div>
        <span className="self-end text-sm font-medium text-primary">
          {actionLabel}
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
    />
  );
}
