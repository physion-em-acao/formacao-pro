import { BookOpen } from "lucide-react";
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
  const emptyTitle = hasActiveFilters
    ? "Nenhum curso encontrado"
    : "Nenhum curso ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Cadastre o primeiro curso para começar a organizar a formação.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/cursos", label: "Limpar filtros" }
    : { href: "/admin/cursos/novo", label: "Novo curso" };
  const emptyIcon = BookOpen;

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
          {result.items.length === 0 ? (
            <ListMobileEmpty
              title={emptyTitle}
              message={emptyMessage}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((course) => (
                <ListMobileCard
                  key={course.id}
                  title={course.name}
                  subtitle={course.slug}
                  href={`/admin/cursos/${course.id}`}
                  meta={
                    <>
                      <Badge variant={course.is_active ? "success" : "neutral"}>
                        {course.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Eduzz: {course.eduzz_product_id ?? "—"}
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
                <TableHead>Nome</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Produto Eduzz</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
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
                result.items.map((course) => (
                  <TableRow key={course.id}>
                    <TableCell className="font-medium">{course.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {course.slug}
                    </TableCell>
                    <TableCell>
                      <Badge variant={course.is_active ? "success" : "neutral"}>
                        {course.is_active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell>{course.eduzz_product_id ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={<Link href={`/admin/cursos/${course.id}`} />}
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
