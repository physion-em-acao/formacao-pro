import type { LucideIcon } from "lucide-react";

import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { AccessLabel } from "@/components/records/access-label";
import { EnrollmentStatusBadge } from "@/components/records/enrollment-status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { EnrollmentListItem } from "@/lib/records/enrollments/queries";
import { getAccessInfo } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function detailHref(enrollment: EnrollmentListItem): string {
  return `/admin/matriculas/${enrollment.id}`;
}

function AccessCell({ enrollment }: { enrollment: EnrollmentListItem }) {
  const access = getAccessInfo([enrollment]);
  if (!access.expiresAt) {
    if (!access.hasActive) return <span className="text-muted-foreground">—</span>;
    return <AccessLabel access={access} className="text-sm font-normal" />;
  }
  return (
    <div className="leading-tight">
      <p className="text-sm tabular-nums text-foreground">
        {formatDatePtBr(access.expiresAt)}
      </p>
      <AccessLabel access={access} className="text-xs" />
    </div>
  );
}

export function EnrollmentsMobileList({
  enrollments,
  empty,
}: {
  enrollments: EnrollmentListItem[];
  empty: EmptyProps;
}) {
  if (enrollments.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {enrollments.map((enrollment) => {
        const access = getAccessInfo([enrollment]);
        return (
          <ListMobileCard
            key={enrollment.id}
            title={enrollment.student?.full_name ?? "—"}
            subtitle={enrollment.course?.name ?? "—"}
            href={detailHref(enrollment)}
            meta={
              <>
                <EnrollmentStatusBadge status={enrollment.status} />
                {access.expiresAt ? (
                  <AccessLabel access={access} className="text-xs" />
                ) : null}
              </>
            }
          />
        );
      })}
    </ListMobileList>
  );
}

export function EnrollmentsTable({
  enrollments,
  empty,
}: {
  enrollments: EnrollmentListItem[];
  empty: EmptyProps;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Aluno</TableHead>
          <TableHead>Curso</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Acesso até</TableHead>
          <TableHead>Matriculado em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {enrollments.length === 0 ? (
          <TableRow>
            <TableCell colSpan={6}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          enrollments.map((enrollment) => (
            <TableRow key={enrollment.id}>
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <InitialsAvatar
                    name={enrollment.student?.full_name ?? "?"}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {enrollment.student?.full_name ?? "—"}
                    </p>
                    {enrollment.student?.email ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {enrollment.student.email}
                      </p>
                    ) : null}
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {enrollment.course?.name ?? "—"}
              </TableCell>
              <TableCell>
                <EnrollmentStatusBadge status={enrollment.status} />
              </TableCell>
              <TableCell>
                <AccessCell enrollment={enrollment} />
              </TableCell>
              <TableCell className="tabular-nums">
                {formatDatePtBr(enrollment.enrolled_at)}
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={detailHref(enrollment)} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
