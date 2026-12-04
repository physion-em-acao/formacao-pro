import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  buildListHref,
  DEFAULT_PAGE_SIZE,
  type PaginatedResult,
} from "@/lib/admin/list-params";

interface ListPaginationProps {
  pathname: string;
  result: Pick<
    PaginatedResult<unknown>,
    "page" | "pageSize" | "total" | "totalPages"
  >;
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
    <div className="flex flex-col gap-2 border-t border-border-subtle px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <p className="text-center text-xs text-muted-foreground sm:text-left">
        <span className="sm:hidden">
          {from}–{to} de {total}
          {totalPages > 1 ? ` · ${page}/${totalPages}` : null}
        </span>
        <span className="hidden sm:inline">
          Mostrando {from}–{to} de {total}
          {totalPages > 1 ? ` · Página ${page} de ${totalPages}` : null}
        </span>
      </p>
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        {prevHref ? (
          <Button
            variant="secondary"
            className="h-11 w-full sm:h-10 sm:w-auto"
            render={<Link href={prevHref} />}
          >
            Anterior
          </Button>
        ) : (
          <Button variant="secondary" className="h-11 w-full sm:h-10 sm:w-auto" disabled>
            Anterior
          </Button>
        )}
        {nextHref ? (
          <Button
            variant="secondary"
            className="h-11 w-full sm:h-10 sm:w-auto"
            render={<Link href={nextHref} />}
          >
            Próxima
          </Button>
        ) : (
          <Button variant="secondary" className="h-11 w-full sm:h-10 sm:w-auto" disabled>
            Próxima
          </Button>
        )}
      </div>
    </div>
  );
}
