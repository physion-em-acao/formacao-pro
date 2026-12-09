"use client";

import Link from "next/link";
import { useId } from "react";

import { AdminSelectField } from "@/components/admin/admin-select-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/admin/list-params";
import { cn } from "@/lib/utils";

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
  /** Embutido no DataPanel — sem card próprio. */
  variant?: "standalone" | "embedded";
}

export function ListFilters({
  action,
  clearHref,
  search,
  selects = [],
  pageSize = DEFAULT_PAGE_SIZE,
  hasActiveFilters = false,
  variant = "standalone",
}: ListFiltersProps) {
  const uid = useId();
  const searchId = `${uid}-${search?.name ?? "q"}`;
  const pageSizeId = `${uid}-pageSize`;

  return (
    <form
      action={action}
      method="get"
      className={cn(
        "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end",
        variant === "standalone" &&
          "mb-4 rounded-2xl border border-border-subtle bg-card/60 p-3",
      )}
    >
      {search ? (
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2 lg:min-w-[200px] lg:flex-1">
          <label
            htmlFor={searchId}
            className="text-xs text-muted-foreground"
          >
            Buscar
          </label>
          <Input
            id={searchId}
            name={search.name ?? "q"}
            defaultValue={search.defaultValue ?? ""}
            placeholder={search.placeholder ?? "Nome ou e-mail"}
            enterKeyHint="search"
            className="h-11 min-h-11 rounded-2xl bg-surface text-base md:h-10 md:min-h-10 md:text-sm"
          />
        </div>
      ) : null}

      {selects.map((select) => (
        <div
          key={select.name}
          className="flex min-w-0 flex-col gap-1.5 lg:min-w-[190px] lg:flex-1"
        >
          <label htmlFor={`${uid}-${select.name}`} className="text-xs text-muted-foreground">
            {select.label}
          </label>
          <AdminSelectField
            id={`${uid}-${select.name}`}
            name={select.name}
            defaultValue={select.defaultValue ?? ""}
            emptyLabel={select.emptyLabel}
            placeholder={select.emptyLabel}
            options={select.options}
          />
        </div>
      ))}

      <div className="flex min-w-0 flex-col gap-1.5 sm:max-w-[9rem] lg:w-[104px] lg:min-w-[104px]">
        <label htmlFor={pageSizeId} className="text-xs text-muted-foreground">
          Por página
        </label>
        <AdminSelectField
          id={pageSizeId}
          name="pageSize"
          defaultValue={String(pageSize)}
          options={PAGE_SIZE_OPTIONS.map((size) => ({
            value: String(size),
            label: String(size),
          }))}
        />
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center lg:ml-auto">
        <Button type="submit" className="h-11 min-h-11 w-full sm:h-10 sm:min-h-10 sm:w-auto">
          Filtrar
        </Button>
        {hasActiveFilters ? (
          <Button
            variant="ghost"
            className="h-11 min-h-11 w-full sm:h-10 sm:min-h-10 sm:w-auto"
            render={<Link href={clearHref} />}
          >
            Limpar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
