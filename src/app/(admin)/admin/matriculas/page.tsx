import { ClipboardList } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { EnrollmentStatusShortcuts } from "@/components/records/enrollment-status-shortcuts";
import {
  EnrollmentsMobileList,
  EnrollmentsTable,
} from "@/components/records/enrollments-list";
import { Button } from "@/components/ui/button";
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
  countEnrollmentsByStatus,
  listEnrollmentsPaged,
} from "@/lib/records/enrollments/queries";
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

  const [result, courses, statusCounts] = await Promise.all([
    listEnrollmentsPaged({ q, status, courseId, page, pageSize }),
    listCourses(),
    countEnrollmentsByStatus(courseId),
  ]);
  const hasActiveFilters = Boolean(
    q || status || courseId || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const empty = {
    title: hasActiveFilters
      ? "Nenhuma matrícula encontrada"
      : "Nenhuma matrícula ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Crie a primeira matrícula para vincular alunos aos cursos.",
    icon: ClipboardList,
    action: hasActiveFilters
      ? { href: "/admin/matriculas", label: "Limpar filtros" }
      : { href: "/admin/matriculas/nova", label: "Nova matrícula" },
  };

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

      <EnrollmentStatusShortcuts
        counts={statusCounts}
        active={status}
        keep={{ q: q || undefined, curso: courseId }}
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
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
        }
      >
        <div className="md:hidden">
          <EnrollmentsMobileList enrollments={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <EnrollmentsTable enrollments={result.items} empty={empty} />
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
