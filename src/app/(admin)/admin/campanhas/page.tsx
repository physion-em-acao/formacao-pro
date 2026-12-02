import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { ListFilters } from "@/components/admin/list-filters";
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
import { listCampaignsPaged } from "@/lib/campaigns/queries";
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

  const result = await listCampaignsPaged({ q, status, page, pageSize });
  const hasActiveFilters = Boolean(
    q || status || pageSize !== DEFAULT_PAGE_SIZE,
  );
  const emptyMessage = hasActiveFilters
    ? "Nenhuma campanha encontrada com esses filtros."
    : "Nenhuma campanha criada.";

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

      <ListFilters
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

      <DataPanel>
        <div className="md:hidden">
          {result.items.length === 0 ? (
            <ListMobileEmpty message={emptyMessage} />
          ) : (
            <div className="divide-y divide-border-subtle">
              {result.items.map((campaign) => (
                <ListMobileCard
                  key={campaign.id}
                  title={campaign.name}
                  subtitle={campaign.subject}
                  href={`/admin/campanhas/${campaign.id}`}
                  actionLabel="Abrir"
                  meta={
                    <>
                      <Badge variant="secondary">
                        {CAMPAIGN_STATUS_LABELS[campaign.status]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Mailchimp: {campaign.mailchimp_campaign_id ?? "—"}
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
                <TableHead>Assunto</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Mailchimp ID</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
                    {emptyMessage}
                  </TableCell>
                </TableRow>
              ) : (
                result.items.map((campaign) => (
                  <TableRow key={campaign.id}>
                    <TableCell className="font-medium">{campaign.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {campaign.subject}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {CAMPAIGN_STATUS_LABELS[campaign.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {campaign.mailchimp_campaign_id ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        render={
                          <Link href={`/admin/campanhas/${campaign.id}`} />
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
