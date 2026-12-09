import { FileText } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import {
  TemplatesMobileList,
  TemplatesTable,
} from "@/components/campaigns/templates-list";
import { Button } from "@/components/ui/button";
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
  const empty = {
    title: hasActiveFilters
      ? "Nenhum template encontrado"
      : "Nenhum template ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Os modelos de comunicação ainda não foram carregados. Verifique a configuração inicial.",
    icon: FileText,
    action: hasActiveFilters
      ? { href: "/admin/templates", label: "Limpar filtros" }
      : { href: "/admin/campanhas", label: "Ver campanhas" },
  };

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
          <TemplatesMobileList templates={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <TemplatesTable templates={result.items} empty={empty} />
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
