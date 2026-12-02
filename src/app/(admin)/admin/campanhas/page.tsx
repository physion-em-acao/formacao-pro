import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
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
import { requirePermission } from "@/lib/auth/session";
import { listCampaigns } from "@/lib/campaigns/queries";
import { CAMPAIGN_STATUS_LABELS } from "@/lib/campaigns/schemas";

export default function CampaignsPage() {
  return (
    <AdminRoute>
      <CampaignsContent />
    </AdminRoute>
  );
}

async function CampaignsContent() {
  await requirePermission("records:view");
  const campaigns = await listCampaigns();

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

      <DataPanel>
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
            {campaigns.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-muted-foreground">
                  Nenhuma campanha criada.
                </TableCell>
              </TableRow>
            ) : (
              campaigns.map((campaign) => (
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
                  <TableCell>{campaign.mailchimp_campaign_id ?? "—"}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      render={<Link href={`/admin/campanhas/${campaign.id}`} />}
                    >
                      Abrir
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DataPanel>
    </>
  );
}
