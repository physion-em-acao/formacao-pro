import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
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
import { listEnrollmentsPaged } from "@/lib/records/enrollments/queries";
import {
  ENROLLMENT_STATUS_LABELS,
  type EnrollmentFormInput,
} from "@/lib/records/enrollments/schemas";

const ENROLLMENT_STATUSES = Object.keys(
  ENROLLMENT_STATUS_LABELS,
) as Array<EnrollmentFormInput["status"]>;

export default function EnrollmentsPage({
  searchParams,
}: PageProps<"/admin/matriculas">) {
  return (
    <AdminRoute>
      <EnrollmentsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function EnrollmentsContent({
  searchParams,
}: Pick<PageProps<"/admin/matriculas">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const status = ENROLLMENT_STATUSES.includes(
    statusRaw as EnrollmentFormInput["status"],
  )
    ? (statusRaw as EnrollmentFormInput["status"])
    : undefined;
  const courseId = parseOptionalString(params.curso);
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [result, courses] = await Promise.all([
    listEnrollmentsPaged({ q, status, courseId, page, pageSize }),
    listCourses(),
  ]);
  const hasActiveFilters = Boolean(
    q || status || courseId || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyMessage = hasActiveFilters
    ? "Nenhuma matrícula encontrada com esses filtros."
    : "Nenhuma matrícula cadastrada.";

  return (
    <>
      <PageHeader
        title="Matrículas"
        description="Situação de cada aluno em cada curso. A comunicação considera o status por curso."
        actions={
          <Button render={<Link href="/admin/matriculas/nova" />}>
            Nova matrícula
          </Button>
        }
      />

      <ListFilters
        action="/admin/matriculas"
        clearHref="/admin/matriculas"
        search={{
          defaultValue: q,
          placeholder: "Aluno (nome ou e-mail)",
        }}
        selects={[
          {
            name: "status",
            label: "Status",
            defaultValue: status,
            emptyLabel: "Todos os status",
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

      <DataPanel>
        <div className="md:hidden">
          {result.items.length === 0 ? (
            <ListMobileEmpty message={emptyMessage} />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((enrollment) => (
                <ListMobileCard
                  key={enrollment.id}
                  title={enrollment.student?.full_name ?? "—"}
                  subtitle={enrollment.course?.name ?? "—"}
                  href={`/admin/matriculas/${enrollment.id}`}
                  meta={
                    <>
                      <Badge
                        variant={
                          enrollment.status === "active" ? "success" : "neutral"
                        }
                      >
                        {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(enrollment.enrolled_at).toLocaleDateString(
                          "pt-BR",
                        )}
                      </span>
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
                <TableHead>Aluno</TableHead>
                <TableHead>Curso</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Matriculado em</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                result.items.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell className="font-medium">
                      {enrollment.student?.full_name ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {enrollment.course?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          enrollment.status === "active" ? "success" : "neutral"
                        }
                      >
                        {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(enrollment.enrolled_at).toLocaleDateString(
                        "pt-BR",
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={
                          <Link href={`/admin/matriculas/${enrollment.id}`} />
                        }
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
          pathname="/admin/matriculas"
          result={result}
          filters={{
            q: q || undefined,
            status,
            curso: courseId,
          }}
        />
      </DataPanel>
    </>
  );
}
