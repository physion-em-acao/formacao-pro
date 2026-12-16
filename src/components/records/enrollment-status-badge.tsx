import { Badge } from "@/components/ui/badge";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";
import type { EnrollmentStatus } from "@/types/database";

const VARIANT: Record<
  EnrollmentStatus,
  "success" | "warning" | "destructive" | "info" | "neutral"
> = {
  active: "success",
  overdue: "warning",
  expired: "neutral",
  cancelled: "destructive",
  pending: "info",
  completed: "neutral",
};

export function EnrollmentStatusBadge({
  status,
  suffix,
}: {
  status: EnrollmentStatus;
  /** Ex.: nome do curso, exibido após o status. */
  suffix?: string | null;
}) {
  return (
    <Badge variant={VARIANT[status]}>
      {ENROLLMENT_STATUS_LABELS[status]}
      {suffix ? ` · ${suffix}` : ""}
    </Badge>
  );
}
