import { Library } from "lucide-react";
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
import { ListDetailButton } from "@/components/admin/list-row-actions";
import { PageHeader } from "@/components/admin/page-header";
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
import { listReleaseContentsPaged } from "@/lib/releases/queries";
import { CONTENT_TYPE_LABELS } from "@/lib/releases/schemas";

const CONTENT_TYPES = Object.keys(
  CONTENT_TYPE_LABELS,
) as Array<keyof typeof CONTENT_TYPE_LABELS>;

export default function ContentsPage({
  searchParams,
}: PageProps<"/admin/conteudos">) {
  return (
    <AdminRoute>
      <ContentsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function ContentsContent({
  searchParams,
}: Pick<PageProps<"/admin/conteudos">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const typeRaw = parseOptionalString(params.tipo);
  const contentType = CONTENT_TYPES.includes(
    typeRaw as keyof typeof CONTENT_TYPE_LABELS,
  )
    ? (typeRaw as keyof typeof CONTENT_TYPE_LABELS)
    : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listReleaseContentsPaged({
    q,
    contentType,
    page,
    pageSize,
  });
  const hasActiveFilters = Boolean(
    q || contentType || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyTitle = hasActiveFilters
    ? "Nenhum conteúdo encontrado"
    : "Nenhum conteúdo ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Cadastre aulas e materiais para vincular aos lançamentos.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/conteudos", label: "Limpar filtros" }
    : { href: "/admin/conteudos/novo", label: "Novo conteúdo" };
  const emptyIcon = Library;

  return (
    <>
      <PageHeader
        title="Conteúdos"
        description="Aulas, materiais e arquivos associados aos lançamentos mensais."
        actions={
          <Button render={<Link href="/admin/conteudos/novo" />}>
            Novo conteúdo
          </Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/conteudos"
            clearHref="/admin/conteudos"
            search={{
              defaultValue: q,
              placeholder: "Título ou URL",
            }}
            selects={[
              {
                name: "tipo",
                label: "Tipo",
                defaultValue: contentType,
                emptyLabel: "Todos os tipos",
                options: CONTENT_TYPES.map((value) => ({
                  value,
                  label: CONTENT_TYPE_LABELS[value],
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
              {result.items.map((content) => (
                <ListMobileCard
                  key={content.id}
                  title={content.title}
                  subtitle={
                    content.monthly_release?.title ?? "Sem lançamento"
                  }
                  href={content.content_url}
                  actionLabel="Abrir link"
                  external
                  meta={
                    <span className="text-xs text-muted-foreground">
                      {CONTENT_TYPE_LABELS[content.content_type]}
                    </span>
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
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Lançamento</TableHead>
                <TableHead>URL</TableHead>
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
                result.items.map((content) => (
                  <TableRow key={content.id}>
                    <TableCell className="font-medium">{content.title}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {CONTENT_TYPE_LABELS[content.content_type]}
                    </TableCell>
                    <TableCell>
                      {content.monthly_release?.title ?? "—"}
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">
                      {content.content_url}
                    </TableCell>
                    <TableCell className="text-right">
                      <ListDetailButton
                        href={content.content_url}
                        external
                        label="Abrir link"
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <ListPagination
          pathname="/admin/conteudos"
          result={result}
          filters={{
            q: q || undefined,
            tipo: contentType,
          }}
        />
      </DataPanel>
    </>
  );
}
