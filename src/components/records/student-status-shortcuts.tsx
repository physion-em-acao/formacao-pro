import { StatusShortcuts } from "@/components/admin/status-shortcuts";
import type { EnrollmentStatusCounts } from "@/lib/records/enrollments/queries";
import type { EnrollmentStatus } from "@/types/database";

/** Atalhos por situação da matrícula na lista de alunos. */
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
    <StatusShortcuts
      pathname="/admin/alunos"
      param="matricula"
      active={active}
      keep={keep}
      items={[
        { value: null, label: "Todos", dot: "bg-muted-foreground/60" },
        { value: "active", label: "Ativos", dot: "bg-success", count: counts.active },
        { value: "overdue", label: "Em atraso", dot: "bg-warning", count: counts.overdue },
        { value: "expired", label: "Expirados", dot: "bg-muted-foreground/60", count: counts.expired },
        { value: "pending", label: "Pendentes", dot: "bg-info", count: counts.pending },
        { value: "cancelled", label: "Cancelados", dot: "bg-destructive", count: counts.cancelled },
      ]}
    />
  );
}
