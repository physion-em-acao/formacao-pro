import { CalendarDays } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { ReleaseStatusShortcuts } from "@/components/releases/release-status-shortcuts";
import {
  ReleasesMobileList,
  ReleasesTable,
} from "@/components/releases/releases-list";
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
  countReleasesByStatus,
  listMonthlyReleasesPaged,
} from "@/lib/releases/queries";
import {
  RELEASE_STATUS_LABELS,
  type MonthlyReleaseFormInput,
} from "@/lib/releases/schemas";

const RELEASE_STATUSES = Object.keys(
  RELEASE_STATUS_LABELS,
) as Array<MonthlyReleaseFormInput["status"]>;

export default function MonthlyReleasesPage({
  searchParams,
}: PageProps<"/admin/lancamentos">) {
  return (
    <AdminRoute>
      <MonthlyReleasesContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function MonthlyReleasesContent({
  searchParams,
}: Pick<PageProps<"/admin/lancamentos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const courseId = parseOptionalString(params.curso);
  const statusRaw = parseOptionalString(params.status);
  const status = RELEASE_STATUSES.includes(
    statusRaw as MonthlyReleaseFormInput["status"],
  )
    ? (statusRaw as MonthlyReleaseFormInput["status"])
    : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [result, courses, statusCounts] = await Promise.all([
    listMonthlyReleasesPaged({ q, courseId, status, page, pageSize }),
    listCourses(),
    countReleasesByStatus(),
  ]);
  const hasActiveFilters = Boolean(
    q || courseId || status || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const empty = {
    title: hasActiveFilters
      ? "Nenhum lançamento encontrado"
      : "Nenhum lançamento ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Cadastre o primeiro lançamento mensal para planejar lives e gravações.",
    icon: CalendarDays,
    action: hasActiveFilters
      ? { href: "/admin/lancamentos", label: "Limpar filtros" }
      : { href: "/admin/lancamentos/novo", label: "Novo lançamento" },
  };

  return (
    <>
      <PageHeader
        title="Lançamentos Mensais"
        description="Calendário de lives por curso, reagendamentos e gravações."
        actions={
          <Button render={<Link href="/admin/lancamentos/novo" />}>
            Novo lançamento
          </Button>
        }
      />

      <ReleaseStatusShortcuts
        counts={statusCounts}
        active={status}
        keep={{ q: q || undefined, curso: courseId }}
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/lancamentos"
            clearHref="/admin/lancamentos"
            search={{
              defaultValue: q,
              placeholder: "Tema ou professor",
            }}
            selects={[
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
              {
                name: "status",
                label: "Status",
                defaultValue: status,
                emptyLabel: "Todos os status",
                options: RELEASE_STATUSES.map((value) => ({
                  value,
                  label: RELEASE_STATUS_LABELS[value],
                })),
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        <div className="md:hidden">
          <ReleasesMobileList releases={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <ReleasesTable releases={result.items} empty={empty} />
        </div>

        <ListPagination
          pathname="/admin/lancamentos"
          result={result}
          filters={{
            q: q || undefined,
            curso: courseId,
            status,
          }}
        />
      </DataPanel>
    </>
  );
}
