import Link from "next/link";

import { Button } from "@/components/ui/button";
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
    <article
      className={cn(
        "flex flex-col gap-3 px-3 py-3.5 sm:px-4",
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <h3 className="truncate text-sm font-medium text-foreground">{title}</h3>
        {subtitle ? (
          <p className="break-all text-sm text-muted-foreground">{subtitle}</p>
        ) : null}
        {meta ? <div className="flex flex-wrap items-center gap-2 pt-0.5">{meta}</div> : null}
      </div>
      <Button
        variant="secondary"
        className="h-11 w-full"
        render={
          <Link
            href={href}
            {...(external
              ? { target: "_blank", rel: "noreferrer" }
              : undefined)}
          />
        }
      >
        {actionLabel}
      </Button>
    </article>
  );
}

interface ListMobileEmptyProps {
  message: string;
}

export function ListMobileEmpty({ message }: ListMobileEmptyProps) {
  return (
    <p className="px-3 py-8 text-center text-sm text-muted-foreground sm:px-4">
      {message}
    </p>
  );
}
