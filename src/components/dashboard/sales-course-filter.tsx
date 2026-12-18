"use client";

import { LayoutGrid, Loader2 } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";

import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type SalesCourseFilterOption = {
  id: string;
  name: string;
};

interface SalesCourseFilterProps {
  value: string;
  courses: SalesCourseFilterOption[];
}

const COURSE_DOT_CLASSES = [
  "bg-primary",
  "bg-info-foreground",
  "bg-success-foreground",
  "bg-warning-foreground",
] as const;

/** Barra de escopo do bloco de vendas: Todos os cursos ou um curso específico. */
export function SalesCourseFilter({ value, courses }: SalesCourseFilterProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Filtrar vendas por curso"
      className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <span className="hidden shrink-0 pr-1 text-xs text-muted-foreground sm:inline">
        Exibindo
      </span>
      <ScopeChip href={pathname} active={value === ""}>
        <LayoutGrid
          size={ICON_SIZE.xs}
          strokeWidth={ICON_STROKE}
          aria-hidden
          className="shrink-0"
        />
        Todos os cursos
      </ScopeChip>
      {courses.map((course, index) => (
        <ScopeChip
          key={course.id}
          href={`${pathname}?curso=${course.id}`}
          active={value === course.id}
          title={course.name}
        >
          <span
            aria-hidden
            className={cn(
              "size-2 shrink-0 rounded-full",
              COURSE_DOT_CLASSES[index % COURSE_DOT_CLASSES.length],
            )}
          />
          <span className="max-w-[14rem] truncate">{course.name}</span>
        </ScopeChip>
      ))}
    </nav>
  );
}

function ScopeChip({
  href,
  active,
  title,
  children,
}: {
  href: string;
  active: boolean;
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      replace
      scroll={false}
      title={title}
      aria-current={active ? "page" : undefined}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        active
          ? "border-primary/35 bg-card font-medium text-foreground shadow-panel"
          : "border-border-subtle bg-surface/60 text-muted-foreground hover:border-border hover:text-foreground",
      )}
    >
      {children}
      <PendingHint />
    </Link>
  );
}

/** Espaço fixo para não deslocar o layout enquanto a navegação carrega. */
function PendingHint() {
  const { pending } = useLinkStatus();
  return (
    <Loader2
      aria-hidden
      size={ICON_SIZE.xs}
      strokeWidth={ICON_STROKE}
      className={cn(
        "-mr-1 shrink-0 animate-spin transition-opacity",
        pending ? "opacity-70" : "w-0 opacity-0",
      )}
    />
  );
}
