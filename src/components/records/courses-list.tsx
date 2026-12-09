import { BookOpen } from "lucide-react";

import { ActiveBadge } from "@/components/admin/active-badge";
import { type ListEmptyConfig, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { ListIconCell } from "@/components/admin/list-icon-cell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Course } from "@/lib/records/courses/queries";
import { formatDateSaoPaulo } from "@/lib/records/students/format";

export function CoursesMobileList({
  courses,
  empty,
}: {
  courses: Course[];
  empty: ListEmptyConfig;
}) {
  if (courses.length === 0) return <ListMobileEmpty {...empty} />;

  return (
    <ListMobileList>
      {courses.map((course) => (
        <ListMobileCard
          key={course.id}
          title={course.name}
          subtitle={course.slug}
          href={`/admin/cursos/${course.id}`}
          meta={
            <>
              <ActiveBadge active={course.is_active} />
              <span className="text-xs text-muted-foreground">
                Eduzz: {course.eduzz_product_id ?? "—"}
              </span>
            </>
          }
        />
      ))}
    </ListMobileList>
  );
}

export function CoursesTable({
  courses,
  empty,
}: {
  courses: Course[];
  empty: ListEmptyConfig;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Curso</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Produto Eduzz</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {courses.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>
              <ListEmptyState {...empty} compact />
            </TableCell>
          </TableRow>
        ) : (
          courses.map((course) => (
            <TableRow key={course.id}>
              <TableCell>
                <ListIconCell icon={BookOpen} title={course.name} subtitle={course.slug} />
              </TableCell>
              <TableCell>
                <ActiveBadge active={course.is_active} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {course.eduzz_product_id ?? "—"}
              </TableCell>
              <TableCell className="tabular-nums">
                {formatDateSaoPaulo(course.created_at)}
              </TableCell>
              <TableCell className="text-right">
                <ListDetailButton href={`/admin/cursos/${course.id}`} />
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
