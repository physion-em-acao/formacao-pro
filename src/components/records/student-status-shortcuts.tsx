import Link from "next/link";

import type { EnrollmentStatusCounts } from "@/lib/records/enrollments/queries";
import { cn } from "@/lib/utils";
import type { EnrollmentStatus } from "@/types/database";

const SHORTCUTS: Array<{ status: EnrollmentStatus | null; label: string; dot: string }> = [
  { status: null, label: "Todos", dot: "bg-muted-foreground/60" },
  { status: "active", label: "Ativos", dot: "bg-success" },
  { status: "expired", label: "Em atraso", dot: "bg-warning" },
  { status: "pending", label: "Pendentes", dot: "bg-info" },
  { status: "cancelled", label: "Cancelados", dot: "bg-destructive" },
];

function buildHref(
  status: EnrollmentStatus | null,
  keep: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(keep)) {
    if (value) params.set(key, value);
  }
  if (status) params.set("matricula", status);
  const query = params.toString();
  return query ? `/admin/alunos?${query}` : "/admin/alunos";
}

/** Atalhos por situação da matrícula, preservando busca e curso. */
export function StudentStatusShortcuts({
  counts,
  active,
  keep,
}: {
  counts: EnrollmentStatusCounts;
  active?: EnrollmentStatus;
  keep: Record<string, string | undefined>;
}) {
  return (
    <nav aria-label="Filtrar por situação" className="mb-4 flex flex-wrap gap-2">
      {SHORTCUTS.map((item) => {
        const selected = (active ?? null) === item.status;
        return (
          <Link
            key={item.label}
            href={buildHref(item.status, keep)}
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
            {item.status ? (
              <span className="tabular-nums text-xs text-muted-foreground">
                {counts[item.status]}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
