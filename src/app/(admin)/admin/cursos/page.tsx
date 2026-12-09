import { BookOpen } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import {
  CoursesMobileList,
  CoursesTable,
} from "@/components/records/courses-list";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_PAGE_SIZE,
  parseOptionalString,
  parsePage,
  parsePageSize,
  parseSearchQuery,
} from "@/lib/admin/list-params";
import { requirePermission } from "@/lib/auth/session";
import { listCoursesPaged } from "@/lib/records/courses/queries";

export default function CoursesPage({
  searchParams,
}: PageProps<"/admin/cursos">) {
  return (
    <AdminRoute>
      <CoursesContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function CoursesContent({
  searchParams,
}: Pick<PageProps<"/admin/cursos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const active =
    statusRaw === "active" ? true : statusRaw === "inactive" ? false : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listCoursesPaged({ q, active, page, pageSize });
  const hasActiveFilters = Boolean(
    q || statusRaw || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const empty = {
    title: hasActiveFilters ? "Nenhum curso encontrado" : "Nenhum curso ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Cadastre o primeiro curso para começar a organizar a formação.",
    icon: BookOpen,
    action: hasActiveFilters
      ? { href: "/admin/cursos", label: "Limpar filtros" }
      : { href: "/admin/cursos/novo", label: "Novo curso" },
  };

  return (
    <>
      <PageHeader
        title="Cursos"
        description="Catálogo de cursos e vínculo com produtos da Eduzz."
        actions={
          <Button render={<Link href="/admin/cursos/novo" />}>Novo curso</Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/cursos"
            clearHref="/admin/cursos"
            search={{
              defaultValue: q,
              placeholder: "Nome, slug ou produto Eduzz",
            }}
            selects={[
              {
                name: "status",
                label: "Status",
                defaultValue: statusRaw,
                emptyLabel: "Todos os status",
                options: [
                  { value: "active", label: "Ativo" },
                  { value: "inactive", label: "Inativo" },
                ],
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        <div className="md:hidden">
          <CoursesMobileList courses={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <CoursesTable courses={result.items} empty={empty} />
        </div>

        <ListPagination
          pathname="/admin/cursos"
          result={result}
          filters={{
            q: q || undefined,
            status: statusRaw,
          }}
        />
      </DataPanel>
    </>
  );
}
