import Link from "next/link";

import { nativeSelectClassName } from "@/components/admin/form-styles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/admin/list-params";

export type ListFilterOption = {
  value: string;
  label: string;
};

interface ListFiltersProps {
  action: string;
  clearHref: string;
  search?: {
    name?: string;
    defaultValue?: string;
    placeholder?: string;
  };
  selects?: Array<{
    name: string;
    label: string;
    defaultValue?: string;
    options: ListFilterOption[];
    emptyLabel: string;
  }>;
  pageSize?: number;
  hasActiveFilters?: boolean;
}

export function ListFilters({
  action,
  clearHref,
  search,
  selects = [],
  pageSize = DEFAULT_PAGE_SIZE,
  hasActiveFilters = false,
}: ListFiltersProps) {
  return (
    <form
      action={action}
      method="get"
      className="mb-4 grid gap-3 rounded-2xl border border-border-subtle bg-card/60 p-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end"
    >
      {search ? (
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2 lg:min-w-[220px] lg:flex-1">
          <label
            htmlFor={search.name ?? "q"}
            className="text-xs text-muted-foreground"
          >
            Buscar
          </label>
          <Input
            id={search.name ?? "q"}
            name={search.name ?? "q"}
            defaultValue={search.defaultValue ?? ""}
            placeholder={search.placeholder ?? "Nome ou e-mail"}
            enterKeyHint="search"
            className="h-11 rounded-2xl bg-surface text-base md:h-10 md:text-sm"
          />
        </div>
      ) : null}

      {selects.map((select) => (
        <div key={select.name} className="flex min-w-0 flex-col gap-1.5 lg:min-w-[160px]">
          <label htmlFor={select.name} className="text-xs text-muted-foreground">
            {select.label}
          </label>
          <select
            id={select.name}
            name={select.name}
            defaultValue={select.defaultValue ?? ""}
            className={`${nativeSelectClassName} h-11 text-base md:h-10 md:text-sm`}
          >
            <option value="">{select.emptyLabel}</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      <div className="flex min-w-0 flex-col gap-1.5 lg:min-w-[120px]">
        <label htmlFor="pageSize" className="text-xs text-muted-foreground">
          Por página
        </label>
        <select
          id="pageSize"
          name="pageSize"
          defaultValue={String(pageSize)}
          className={`${nativeSelectClassName} h-11 text-base md:h-10 md:text-sm`}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center lg:ml-auto">
        <Button type="submit" variant="secondary" className="h-11 w-full sm:w-auto md:h-8">
          Filtrar
        </Button>
        {hasActiveFilters ? (
          <Button
            variant="ghost"
            className="h-11 w-full sm:w-auto md:h-8"
            render={<Link href={clearHref} />}
          >
            Limpar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
