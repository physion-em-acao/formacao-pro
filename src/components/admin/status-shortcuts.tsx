import Link from "next/link";

import { cn } from "@/lib/utils";

export type StatusShortcut = {
  value: string | null;
  label: string;
  dot: string;
  count?: number;
};

function buildHref(
  pathname: string,
  param: string,
  value: string | null,
  keep: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, entry] of Object.entries(keep)) {
    if (entry) params.set(key, entry);
  }
  if (value) params.set(param, value);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** Atalhos de filtro por situação, preservando os demais filtros da URL. */
export function StatusShortcuts({
  pathname,
  param = "status",
  items,
  active,
  keep,
}: {
  pathname: string;
  param?: string;
  items: StatusShortcut[];
  active?: string;
  keep: Record<string, string | undefined>;
}) {
  return (
    <nav aria-label="Filtrar por situação" className="mb-4 flex flex-wrap gap-2">
      {items.map((item) => {
        const selected = (active ?? null) === item.value;
        return (
          <Link
            key={item.label}
            href={buildHref(pathname, param, item.value, keep)}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
              selected
                ? "border-primary/40 bg-primary-soft text-foreground"
                : "border-border-subtle bg-card text-muted-foreground hover:border-border hover:text-foreground",
            )}
          >
            <span aria-hidden className={cn("size-2 rounded-full", item.dot)} />
            {item.label}
            {item.count !== undefined ? (
              <span className="tabular-nums text-xs text-muted-foreground">
                {item.count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
