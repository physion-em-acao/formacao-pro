import { CalendarDays } from "lucide-react";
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
import { listMonthlyReleasesPaged } from "@/lib/releases/queries";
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

  const [result, courses] = await Promise.all([
    listMonthlyReleasesPaged({ q, courseId, status, page, pageSize }),
    listCourses(),
  ]);
  const hasActiveFilters = Boolean(
    q || courseId || status || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyTitle = hasActiveFilters
    ? "Nenhum lançamento encontrado"
    : "Nenhum lançamento ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Cadastre o primeiro lançamento mensal para planejar lives e gravações.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/lancamentos", label: "Limpar filtros" }
    : { href: "/admin/lancamentos/novo", label: "Novo lançamento" };
  const emptyIcon = CalendarDays;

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
          {result.items.length === 0 ? (
            <ListMobileEmpty
              title={emptyTitle}
              message={emptyMessage}
              icon={emptyIcon}
              action={emptyAction}
            />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((release) => (
                <ListMobileCard
                  key={release.id}
                  title={release.title}
                  subtitle={release.course?.name ?? "—"}
                  href={`/admin/lancamentos/${release.id}`}
                  actionLabel="Abrir"
                  meta={
                    <>
                      <Badge variant="secondary">
                        {RELEASE_STATUS_LABELS[release.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(release.live_at).toLocaleString("pt-BR")}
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
                <TableHead>Tema</TableHead>
                <TableHead>Curso</TableHead>
                <TableHead>Live</TableHead>
                <TableHead>Status</TableHead>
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
                result.items.map((release) => (
                  <TableRow key={release.id}>
                    <TableCell className="font-medium">{release.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {release.course?.name ?? "—"}
                    </TableCell>
                    <TableCell>
                      {new Date(release.live_at).toLocaleString("pt-BR")}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {RELEASE_STATUS_LABELS[release.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={
                          <Link href={`/admin/lancamentos/${release.id}`} />
                        }
                      >
                        Abrir
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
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
