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
import { getAccessInfo } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";
import type { StudentListItem } from "@/lib/records/students/queries";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function EnrollmentBadges({ student, limit }: { student: StudentListItem; limit?: number }) {
  const rows = student.enrollments ?? [];
  if (rows.length === 0) return <span className="text-muted-foreground">—</span>;
  return (
    <>
      {rows.slice(0, limit).map((enrollment) => (
        <EnrollmentStatusBadge
          key={enrollment.id}
          status={enrollment.status}
          suffix={enrollment.course?.name}
        />
      ))}
    </>
  );
}

function AccessCell({ student }: { student: StudentListItem }) {
  const access = getAccessInfo(student.enrollments ?? []);
  if (!access.expiresAt) {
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

export function StudentsMobileList({
  students,
  empty,
}: {
  students: StudentListItem[];
  empty: EmptyProps;
}) {
  if (students.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {students.map((student) => {
        const access = getAccessInfo(student.enrollments ?? []);
        return (
          <ListMobileCard
            key={student.id}
            title={student.full_name}
            subtitle={student.email}
            href={`/admin/alunos/${student.id}`}
            meta={
              <>
                <EnrollmentBadges student={student} limit={2} />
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

export function StudentsTable({
  students,
  empty,
}: {
  students: StudentListItem[];
  empty: EmptyProps;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Aluno</TableHead>
          <TableHead>Matrículas</TableHead>
          <TableHead>Acesso até</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.length === 0 ? (
          <TableRow>
            <TableCell colSpan={4}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          students.map((student) => (
            <TableRow key={student.id}>
              <TableCell>
                <div className="flex min-w-0 items-center gap-3">
                  <InitialsAvatar name={student.full_name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {student.full_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {student.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-wrap gap-1.5">
                  <EnrollmentBadges student={student} />
                </div>
              </TableCell>
              <TableCell>
                <AccessCell student={student} />
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={`/admin/alunos/${student.id}`} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
