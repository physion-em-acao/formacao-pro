import { BookOpen, type LucideIcon } from "lucide-react";

import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { type ListEmptyAction, ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
  ListMobileList,
} from "@/components/admin/list-mobile-card";
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Course } from "@/lib/records/courses/queries";
import { formatDatePtBr } from "@/lib/records/students/format";

type EmptyProps = {
  title: string;
  message: string;
  icon: LucideIcon;
  action: ListEmptyAction;
};

function CourseStatusBadge({ course }: { course: Course }) {
  return (
    <Badge variant={course.is_active ? "success" : "neutral"}>
      {course.is_active ? "Ativo" : "Inativo"}
    </Badge>
  );
}

export function CoursesMobileList({
  courses,
  empty,
}: {
  courses: Course[];
  empty: EmptyProps;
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
              <CourseStatusBadge course={course} />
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
  empty: EmptyProps;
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
                <div className="flex min-w-0 items-center gap-3">
                  <EntityIcon
                    icon={BookOpen}
                    className="size-9 rounded-xl ring-0 [&_svg]:size-[18px]"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {course.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {course.slug}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <CourseStatusBadge course={course} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {course.eduzz_product_id ?? "—"}
              </TableCell>
              <TableCell className="tabular-nums">
                {formatDatePtBr(course.created_at)}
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
