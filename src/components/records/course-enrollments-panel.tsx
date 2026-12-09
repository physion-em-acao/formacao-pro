import { ChevronRight, Users } from "lucide-react";
import Link from "next/link";

import { DataPanel } from "@/components/admin/data-panel";
import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { AccessLabel } from "@/components/records/access-label";
import { EnrollmentStatusBadge } from "@/components/records/enrollment-status-badge";
import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { EnrollmentListItem } from "@/lib/records/enrollments/queries";
import { getAccessInfo } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";

/** Matrículas mais recentes de um curso, com acesso ao aluno. */
export function CourseEnrollmentsPanel({
  courseId,
  enrollments,
  total,
}: {
  courseId: string;
  enrollments: EnrollmentListItem[];
  total: number;
}) {
  return (
    <DataPanel
      title="Matrículas recentes"
      description={`${total} ${total === 1 ? "matrícula" : "matrículas"} neste curso.`}
      actions={
        total > enrollments.length ? (
          <Button
            variant="ghost"
            size="sm"
            render={<Link href={`/admin/matriculas?curso=${courseId}`} />}
          >
            Ver todas
          </Button>
        ) : null
      }
    >
      {enrollments.length === 0 ? (
        <ListEmptyState
          compact
          icon={Users}
          title="Nenhuma matrícula"
          message="Ainda não há alunos matriculados neste curso."
        />
      ) : (
        <ul className="divide-y divide-border-subtle/70">
          {enrollments.map((enrollment) => {
            const access = getAccessInfo([enrollment]);
            const name = enrollment.student?.full_name ?? "Aluno";
            return (
              <li key={enrollment.id}>
                <Link
                  href={`/admin/matriculas/${enrollment.id}`}
                  className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-surface-elevated/50 focus-visible:bg-surface-elevated/60 focus-visible:outline-none"
                >
                  <InitialsAvatar name={name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">{name}</p>
                      <EnrollmentStatusBadge status={enrollment.status} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      Desde {formatDatePtBr(enrollment.enrolled_at)}
                      {enrollment.status === "active" && enrollment.expires_at ? (
                        <>
                          {" · "}
                          <AccessLabel access={access} />
                        </>
                      ) : null}
                    </p>
                  </div>
                  <ChevronRight
                    aria-hidden
                    size={ICON_SIZE.sm}
                    strokeWidth={ICON_STROKE}
                    absoluteStrokeWidth
                    className="shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </DataPanel>
  );
}
