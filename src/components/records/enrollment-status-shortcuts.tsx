import { StatusShortcuts } from "@/components/admin/status-shortcuts";
import type { EnrollmentStatusCounts } from "@/lib/records/enrollments/queries";
import type { EnrollmentStatus } from "@/types/database";

/** Atalhos por status na lista de matrículas. */
export function EnrollmentStatusShortcuts({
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
      pathname="/admin/matriculas"
      param="status"
      active={active}
      keep={keep}
      items={[
        { value: null, label: "Todas", dot: "bg-muted-foreground/60" },
        { value: "active", label: "Ativas", dot: "bg-success", count: counts.active },
        { value: "expired", label: "Em atraso", dot: "bg-warning", count: counts.expired },
        { value: "pending", label: "Pendentes", dot: "bg-info", count: counts.pending },
        { value: "completed", label: "Concluídas", dot: "bg-muted-foreground", count: counts.completed },
        { value: "cancelled", label: "Canceladas", dot: "bg-destructive", count: counts.cancelled },
      ]}
    />
  );
}
