import { Library } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import {
  ContentsMobileList,
  ContentsTable,
} from "@/components/releases/contents-list";
import { Button } from "@/components/ui/button";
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
  const empty = {
    title: hasActiveFilters
      ? "Nenhum conteúdo encontrado"
      : "Nenhum conteúdo ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Cadastre aulas e materiais para vincular aos lançamentos.",
    icon: Library,
    action: hasActiveFilters
      ? { href: "/admin/conteudos", label: "Limpar filtros" }
      : { href: "/admin/conteudos/novo", label: "Novo conteúdo" },
  };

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
          <ContentsMobileList contents={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <ContentsTable contents={result.items} empty={empty} />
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
