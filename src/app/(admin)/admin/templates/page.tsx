import { FileText } from "lucide-react";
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
import { listTemplatesPaged } from "@/lib/campaigns/queries";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

const COMMUNICATION_TYPES = Object.keys(
  COMMUNICATION_TYPE_LABELS,
) as Array<keyof typeof COMMUNICATION_TYPE_LABELS>;

export default function TemplatesPage({
  searchParams,
}: PageProps<"/admin/templates">) {
  return (
    <AdminRoute>
      <TemplatesContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function TemplatesContent({
  searchParams,
}: Pick<PageProps<"/admin/templates">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const typeRaw = parseOptionalString(params.tipo);
  const communicationType = COMMUNICATION_TYPES.includes(
    typeRaw as keyof typeof COMMUNICATION_TYPE_LABELS,
  )
    ? (typeRaw as keyof typeof COMMUNICATION_TYPE_LABELS)
    : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listTemplatesPaged({
    q,
    communicationType,
    page,
    pageSize,
  });
  const hasActiveFilters = Boolean(
    q || communicationType || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyTitle = hasActiveFilters
    ? "Nenhum template encontrado"
    : "Nenhum template ainda";
  const emptyMessage = hasActiveFilters
    ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
    : "Os modelos de comunicação ainda não foram carregados. Verifique a configuração inicial.";
  const emptyAction = hasActiveFilters
    ? { href: "/admin/templates", label: "Limpar filtros" }
    : { href: "/admin/campanhas", label: "Ver campanhas" };
  const emptyIcon = FileText;

  return (
    <>
      <PageHeader
        title="Templates"
        description="Modelos editáveis das quatro comunicações. Variáveis: {{student_name}}, {{course_name}}, {{release_title}}, etc."
        actions={
          <Button
            variant="secondary"
            render={<Link href="/admin/campanhas" />}
          >
            Ver campanhas
          </Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/templates"
            clearHref="/admin/templates"
            search={{
              defaultValue: q,
              placeholder: "Nome ou assunto",
            }}
            selects={[
              {
                name: "tipo",
                label: "Tipo",
                defaultValue: communicationType,
                emptyLabel: "Todos os tipos",
                options: COMMUNICATION_TYPES.map((value) => ({
                  value,
                  label: COMMUNICATION_TYPE_LABELS[value],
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
              {result.items.map((template) => (
                <ListMobileCard
                  key={template.id}
                  title={template.name}
                  subtitle={template.subject}
                  href={`/admin/templates/${template.id}`}
                  meta={
                    <span className="text-xs text-muted-foreground">
                      {COMMUNICATION_TYPE_LABELS[template.communication_type]}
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
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Assunto</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4}>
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
                result.items.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell className="font-medium">{template.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {COMMUNICATION_TYPE_LABELS[template.communication_type]}
                    </TableCell>
                    <TableCell>{template.subject}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={
                          <Link href={`/admin/templates/${template.id}`} />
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
          pathname="/admin/templates"
          result={result}
          filters={{
            q: q || undefined,
            tipo: communicationType,
          }}
        />
      </DataPanel>
    </>
  );
}
