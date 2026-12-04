import { Users } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import {
  ListMobileCard,
  ListMobileEmpty,
} from "@/components/admin/list-mobile-card";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DEFAULT_PAGE_SIZE,
  parseOptionalString,
  parsePage,
  parsePageSize,
  parseSearchQuery,
} from "@/lib/admin/list-params";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import {
  ENROLLMENT_STATUS_LABELS,
  type EnrollmentFormInput,
} from "@/lib/records/enrollments/schemas";
import { listStudentsPaged } from "@/lib/records/students/queries";
import {
  STUDENT_STATUS_LABELS,
  type StudentFormInput,
} from "@/lib/records/students/schemas";

const STUDENT_STATUSES = Object.keys(
  STUDENT_STATUS_LABELS,
) as Array<StudentFormInput["status"]>;

const ENROLLMENT_STATUSES = Object.keys(
  ENROLLMENT_STATUS_LABELS,
) as Array<EnrollmentFormInput["status"]>;

function enrollmentBadgeVariant(
  status: EnrollmentFormInput["status"],
): "success" | "warning" | "neutral" | "destructive" {
  if (status === "active") return "success";
  if (status === "expired") return "warning";
  if (status === "cancelled") return "destructive";
  return "neutral";
}

export default function StudentsPage({
  searchParams,
}: PageProps<"/admin/alunos">) {
  return (
    <AdminRoute>
      <StudentsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function StudentsContent({
  searchParams,
}: Pick<PageProps<"/admin/alunos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const status = STUDENT_STATUSES.includes(
    statusRaw as StudentFormInput["status"],
  )
    ? (statusRaw as StudentFormInput["status"])
    : undefined;
  const enrollmentStatusRaw = parseOptionalString(params.matricula);
  const enrollmentStatus = ENROLLMENT_STATUSES.includes(
    enrollmentStatusRaw as EnrollmentFormInput["status"],
  )
    ? (enrollmentStatusRaw as EnrollmentFormInput["status"])
    : undefined;
  const courseId = parseOptionalString(params.curso);
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [result, courses] = await Promise.all([
    listStudentsPaged({
      q,
      status,
      enrollmentStatus,
      courseId,
      page,
      pageSize,
    }),
    listCourses(),
  ]);
  const hasActiveFilters = Boolean(
    q ||
      status ||
      enrollmentStatus ||
      courseId ||
      pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyTitle = hasActiveFilters
    ? "Nenhum aluno encontrado"
    : "Nenhum aluno ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Cadastre o primeiro aluno ou aguarde a sincronização com a Eduzz.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/alunos", label: "Limpar filtros" }
    : { href: "/admin/alunos/novo", label: "Novo aluno" };
  const emptyIcon = Users;

  return (
    <>
      <PageHeader
        title="Alunos"
        description="Cadastro de alunos, preferências de comunicação e consentimento."
        actions={
          <Button render={<Link href="/admin/alunos/novo" />}>Novo aluno</Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/alunos"
            clearHref="/admin/alunos"
            search={{
              defaultValue: q,
              placeholder: "Nome ou e-mail",
            }}
            selects={[
              {
                name: "status",
                label: "Cadastro",
                defaultValue: status,
                emptyLabel: "Todos os cadastros",
                options: STUDENT_STATUSES.map((value) => ({
                  value,
                  label: STUDENT_STATUS_LABELS[value],
                })),
              },
              {
                name: "matricula",
                label: "Matrícula",
                defaultValue: enrollmentStatus,
                emptyLabel: "Todas as matrículas",
                options: ENROLLMENT_STATUSES.map((value) => ({
                  value,
                  label: ENROLLMENT_STATUS_LABELS[value],
                })),
              },
              {
                name: "curso",
                label: "Curso",
                defaultValue: courseId,
                emptyLabel: "Todos os cursos",
                options: courses.map((course) => ({
                  value: course.id,
                  label: course.name,
                })),
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        <div className="md:hidden">
          {result.items.length === 0 ? (
            <ListMobileEmpty
              title={emptyTitle}
              message={emptyMessage}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((student) => (
                <ListMobileCard
                  key={student.id}
                  title={student.full_name}
                  subtitle={student.email}
                  href={`/admin/alunos/${student.id}`}
                  meta={
                    <>
                      <Badge
                        variant={
                          student.status === "active" ? "success" : "neutral"
                        }
                      >
                        {STUDENT_STATUS_LABELS[student.status]}
                      </Badge>
                      {(student.enrollments ?? []).slice(0, 2).map((enrollment) => (
                        <Badge
                          key={enrollment.id}
                          variant={enrollmentBadgeVariant(enrollment.status)}
                        >
                          {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                          {enrollment.course?.name
                            ? ` · ${enrollment.course.name}`
                            : ""}
                        </Badge>
                      ))}
                    </>
                  }
                />
              ))}
            </div>
          )}
        </div>

        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Cadastro</TableHead>
                <TableHead>Matrículas</TableHead>
                <TableHead>E-mail marketing</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <ListEmptyState
                      title={emptyTitle}
                      message={emptyMessage}
                      icon={emptyIcon}
                      action={emptyAction}
                      compact
                    />
                  </TableCell>
                </TableRow>
              ) : (
                result.items.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">
                      {student.full_name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {student.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          student.status === "active" ? "success" : "neutral"
                        }
                      >
                        {STUDENT_STATUS_LABELS[student.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {(student.enrollments ?? []).length === 0 ? (
                          <span className="text-muted-foreground">—</span>
                        ) : (
                          (student.enrollments ?? []).map((enrollment) => (
                            <Badge
                              key={enrollment.id}
                              variant={enrollmentBadgeVariant(
                                enrollment.status,
                              )}
                            >
                              {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                              {enrollment.course?.name
                                ? ` · ${enrollment.course.name}`
                                : ""}
                            </Badge>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {student.email_opt_in && !student.unsubscribed_at
                        ? "Sim"
                        : "Não"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={<Link href={`/admin/alunos/${student.id}`} />}
                      >
                        Editar
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <ListPagination
          pathname="/admin/alunos"
          result={result}
          filters={{
            q: q || undefined,
            status,
            matricula: enrollmentStatus,
            curso: courseId,
          }}
        />
      </DataPanel>
    </>
  );
}
