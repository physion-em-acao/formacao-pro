import { Link2 } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { buildListEmpty } from "@/components/admin/list-empty-state";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import {
  ShortLinksMobileList,
  ShortLinksTable,
} from "@/components/short-links/short-links-list";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_PAGE_SIZE,
  parseOptionalString,
  parsePage,
  parsePageSize,
  parseSearchQuery,
} from "@/lib/admin/list-params";
import { requirePermission } from "@/lib/auth/session";
import {
  getShortLinkBaseUrl,
  listShortLinksPaged,
} from "@/lib/short-links/queries";

export default function ShortLinksPage({
  searchParams,
}: PageProps<"/admin/links">) {
  return (
    <AdminRoute>
      <ShortLinksContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function ShortLinksContent({
  searchParams,
}: Pick<PageProps<"/admin/links">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const active =
    statusRaw === "active" ? true : statusRaw === "inactive" ? false : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const result = await listShortLinksPaged({ q, active, page, pageSize });
  const baseUrl = getShortLinkBaseUrl();
  const hasActiveFilters = Boolean(
    q || statusRaw || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const empty = buildListEmpty({
    filtered: hasActiveFilters,
    clearHref: "/admin/links",
    icon: Link2,
    filteredTitle: "Nenhum link encontrado",
    emptyTitle: "Nenhum link curto ainda",
    emptyMessage: "Crie um link curto para divulgar no Instagram, WhatsApp ou e-mail.",
    emptyAction: { href: "/admin/links/novo", label: "Novo link" },
  });

  return (
    <>
      <PageHeader
        title="Links curtos"
        description="Encurtador próprio, sem anúncios, com contagem de cliques."
        actions={
          <Button render={<Link href="/admin/links/novo" />}>Novo link</Button>
        }
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/links"
            clearHref="/admin/links"
            search={{
              defaultValue: q,
              placeholder: "Nome, slug ou destino",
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
          <ShortLinksMobileList links={result.items} baseUrl={baseUrl} empty={empty} />
        </div>

        <div className="hidden md:block">
          <ShortLinksTable links={result.items} baseUrl={baseUrl} empty={empty} />
        </div>

        <ListPagination
          pathname="/admin/links"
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
