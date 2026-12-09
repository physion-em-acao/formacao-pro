import { Mail } from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
import { ListPagination } from "@/components/admin/list-pagination";
import { PageHeader } from "@/components/admin/page-header";
import { CampaignStatusShortcuts } from "@/components/campaigns/campaign-status-shortcuts";
import {
  CampaignsMobileList,
  CampaignsTable,
} from "@/components/campaigns/campaigns-list";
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
  countCampaignsByStatus,
  listCampaignsPaged,
} from "@/lib/campaigns/queries";
import { CAMPAIGN_STATUS_LABELS } from "@/lib/campaigns/schemas";

const CAMPAIGN_STATUSES = Object.keys(
  CAMPAIGN_STATUS_LABELS,
) as Array<keyof typeof CAMPAIGN_STATUS_LABELS>;

export default function CampaignsPage({
  searchParams,
}: PageProps<"/admin/campanhas">) {
  return (
    <AdminRoute>
      <CampaignsContent searchParams={searchParams} />
    </AdminRoute>
  );
}

async function CampaignsContent({
  searchParams,
}: Pick<PageProps<"/admin/campanhas">, "searchParams">) {
  await requirePermission("records:view");
  const params = await searchParams;
  const q = parseSearchQuery(params.q);
  const statusRaw = parseOptionalString(params.status);
  const status = CAMPAIGN_STATUSES.includes(
    statusRaw as keyof typeof CAMPAIGN_STATUS_LABELS,
  )
    ? (statusRaw as keyof typeof CAMPAIGN_STATUS_LABELS)
    : undefined;
  const page = parsePage(params.page);
  const pageSize = parsePageSize(params.pageSize);

  const [result, statusCounts] = await Promise.all([
    listCampaignsPaged({ q, status, page, pageSize }),
    countCampaignsByStatus(),
  ]);
  const hasActiveFilters = Boolean(
    q || status || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const empty = {
    title: hasActiveFilters
      ? "Nenhuma campanha encontrada"
      : "Nenhuma campanha ainda",
    message: hasActiveFilters
      ? "Nada corresponde aos filtros atuais. Ajuste a busca ou limpe os filtros."
      : "Crie a primeira campanha para preparar o envio no Mailchimp.",
    icon: Mail,
    action: hasActiveFilters
      ? { href: "/admin/campanhas", label: "Limpar filtros" }
      : { href: "/admin/campanhas/nova", label: "Nova campanha" },
  };

  return (
    <>
      <PageHeader
        title="Campanhas"
        description="Rascunhos locais e no Mailchimp. O envio é sempre manual na conta Mailchimp."
        actions={
          <Button render={<Link href="/admin/campanhas/nova" />}>
            Nova campanha
          </Button>
        }
      />

      <CampaignStatusShortcuts
        counts={statusCounts}
        active={status}
        keep={{
          q: q || undefined,
          pageSize:
            pageSize !== DEFAULT_PAGE_SIZE ? String(pageSize) : undefined,
        }}
      />

      <DataPanel
        toolbar={
          <ListFilters
            variant="embedded"
            action="/admin/campanhas"
            clearHref="/admin/campanhas"
            search={{
              defaultValue: q,
              placeholder: "Nome, assunto ou ID Mailchimp",
            }}
            selects={[
              {
                name: "status",
                label: "Status",
                defaultValue: status,
                emptyLabel: "Todos os status",
                options: CAMPAIGN_STATUSES.map((value) => ({
                  value,
                  label: CAMPAIGN_STATUS_LABELS[value],
                })),
              },
            ]}
            pageSize={pageSize}
            hasActiveFilters={hasActiveFilters}
          />
        }
      >
        <div className="md:hidden">
          <CampaignsMobileList campaigns={result.items} empty={empty} />
        </div>

        <div className="hidden md:block">
          <CampaignsTable campaigns={result.items} empty={empty} />
        </div>

        <ListPagination
          pathname="/admin/campanhas"
          result={result}
          filters={{
            q: q || undefined,
            status,
          }}
        />
      </DataPanel>
    </>
  );
}
