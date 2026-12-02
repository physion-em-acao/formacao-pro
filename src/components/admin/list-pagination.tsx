import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  buildListHref,
  DEFAULT_PAGE_SIZE,
  type PaginatedResult,
} from "@/lib/admin/list-params";

interface ListPaginationProps {
  pathname: string;
  result: Pick<PaginatedResult<unknown>, "page" | "pageSize" | "total" | "totalPages">;
  filters?: Record<string, string | undefined>;
}

export function ListPagination({
  pathname,
  result,
  filters = {},
}: ListPaginationProps) {
  const { page, pageSize, total, totalPages } = result;
  if (total === 0) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const baseFilters = {
    ...filters,
    pageSize: pageSize === DEFAULT_PAGE_SIZE ? undefined : String(pageSize),
  };

  const prevHref =
    page > 1
      ? buildListHref(pathname, {
          ...baseFilters,
          page: page === 2 ? undefined : String(page - 1),
        })
      : null;
  const nextHref =
    page < totalPages
      ? buildListHref(pathname, {
          ...baseFilters,
          page: String(page + 1),
        })
      : null;

  return (
    <div className="flex flex-col gap-3 border-t border-border-subtle px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">
        Mostrando {from}–{to} de {total}
        {totalPages > 1 ? ` · Página ${page} de ${totalPages}` : null}
      </p>
      <div className="flex items-center gap-2">
        {prevHref ? (
          <Button variant="secondary" size="sm" render={<Link href={prevHref} />}>
            Anterior
          </Button>
        ) : (
          <Button variant="secondary" size="sm" disabled>
            Anterior
          </Button>
        )}
        {nextHref ? (
          <Button variant="secondary" size="sm" render={<Link href={nextHref} />}>
            Próxima
          </Button>
        ) : (
          <Button variant="secondary" size="sm" disabled>
            Próxima
          </Button>
        )}
      </div>
    </div>
  );
}
