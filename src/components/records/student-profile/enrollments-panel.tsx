import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { AccessLabel } from "@/components/records/access-label";
import { EnrollmentStatusBadge } from "@/components/records/enrollment-status-badge";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  type AccessTone,
  getAccessInfo,
  getAccessProgress,
} from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";
import type { StudentEnrollmentSummary } from "@/lib/records/students/queries";
import { cn } from "@/lib/utils";

const BAR_TONE: Record<AccessTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  neutral: "bg-muted-foreground/40",
};

function EnrollmentCard({ enrollment }: { enrollment: StudentEnrollmentSummary }) {
  const isActive = enrollment.status === "active";
  const access = getAccessInfo([{ ...enrollment, status: "active" }]);
  const progress = getAccessProgress(enrollment.enrolled_at, enrollment.expires_at);
  const barTone = isActive ? access.tone : "neutral";

  return (
    <li>
      <Link
        href={`/admin/matriculas/${enrollment.id}`}
        className="group flex h-full flex-col gap-4 rounded-xl border border-border-subtle bg-surface/40 p-4 transition-colors hover:border-primary/40 hover:bg-surface-elevated/50 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <p className="truncate text-sm font-semibold text-foreground">
              {enrollment.course?.name ?? "Curso"}
            </p>
            <EnrollmentStatusBadge status={enrollment.status} />
          </div>
          <ChevronRight
            aria-hidden
            size={ICON_SIZE.sm}
            strokeWidth={ICON_STROKE}
            absoluteStrokeWidth
            className="mt-0.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          />
        </div>

        {progress !== null ? (
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-label="Período de acesso consumido"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden rounded-full bg-muted/70"
            >
              <div
                className={cn("h-full rounded-full", BAR_TONE[barTone])}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
              <span>{formatDatePtBr(enrollment.enrolled_at)}</span>
              <span>{formatDatePtBr(enrollment.expires_at)}</span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Desde {formatDatePtBr(enrollment.enrolled_at)} · sem data de expiração
          </p>
        )}

        {isActive && enrollment.expires_at ? (
          <AccessLabel access={access} className="text-xs" />
        ) : null}
      </Link>
    </li>
  );
}

export function EnrollmentsPanel({
  enrollments,
}: {
  enrollments: StudentEnrollmentSummary[];
}) {
  return (
    <DataPanel
      title="Matrículas"
      description="Período de acesso de cada curso."
    >
      {enrollments.length === 0 ? (
        <ListEmptyState
          compact
          title="Nenhuma matrícula"
          message="Este aluno ainda não possui matrícula vinculada."
        />
      ) : (
        <ul className="grid gap-3 p-4 sm:grid-cols-2">
          {enrollments.map((enrollment) => (
            <EnrollmentCard key={enrollment.id} enrollment={enrollment} />
          ))}
        </ul>
      )}
    </DataPanel>
  );
}
