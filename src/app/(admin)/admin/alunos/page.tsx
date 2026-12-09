import { Users } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { StudentStatusShortcuts } from "@/components/records/student-status-shortcuts";
import {
  StudentsMobileList,
  StudentsTable,
} from "@/components/records/students-list";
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
  ENROLLMENT_STATUS_LABELS,
  type EnrollmentFormInput,
} from "@/lib/records/enrollments/schemas";
import { countStudentsByEnrollmentStatus } from "@/lib/records/enrollments/queries";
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

  const [result, courses, statusCounts] = await Promise.all([
    listStudentsPaged({
      q,
      status,
      enrollmentStatus,
      courseId,
      page,
      pageSize,
    }),
    listCourses(),
    countStudentsByEnrollmentStatus(),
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
  const empty = {
    title: emptyTitle,
    message: emptyMessage,
    icon: Users,
    action: emptyAction,
  };

  return (
    <>
      <PageHeader
        title="Alunos"
        description="Situação das matrículas, acesso e contato de cada aluno."
        actions={
          <Button render={<Link href="/admin/alunos/novo" />}>Novo aluno</Button>
        }
      />

      <StudentStatusShortcuts
        counts={statusCounts}
        active={enrollmentStatus}
        keep={{ q: q || undefined, status, curso: courseId }}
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
          <StudentsMobileList students={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <StudentsTable students={result.items} empty={empty} />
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
