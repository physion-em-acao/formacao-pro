import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { CampaignActions } from "@/components/campaigns/campaign-actions";
import { Badge } from "@/components/ui/badge";
import { requirePermission } from "@/lib/auth/session";
import { getCampaign } from "@/lib/campaigns/queries";
import { CAMPAIGN_STATUS_LABELS } from "@/lib/campaigns/schemas";

export default function CampaignDetailPage({
  params,
}: PageProps<"/admin/campanhas/[id]">) {
  return (
    <AdminRoute>
      <CampaignDetailContent params={params} />
    </AdminRoute>
  );
}

async function CampaignDetailContent({
  params,
}: Pick<PageProps<"/admin/campanhas/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const campaign = await getCampaign(id);
  if (!campaign) notFound();

  return (
    <>
      <PageHeader
        title={campaign.name}
        description="Revise o conteúdo e prepare o rascunho. O envio final é feito manualmente no Mailchimp."
      />
      <div className="mb-4 flex items-center gap-2">
        <Badge>{CAMPAIGN_STATUS_LABELS[campaign.status]}</Badge>
        {campaign.mailchimp_campaign_id ? (
          <span className="text-sm text-muted-foreground">
            Mailchimp: {campaign.mailchimp_campaign_id}
          </span>
        ) : null}
      </div>
      {campaign.error_message ? (
        <p className="mb-4 text-sm text-destructive">{campaign.error_message}</p>
      ) : null}
      <DataPanel title={campaign.subject} className="mb-6">
        <div
          className="prose prose-invert prose-sm max-w-none p-4 text-foreground"
          dangerouslySetInnerHTML={{ __html: campaign.html_body }}
        />
      </DataPanel>
      <CampaignActions campaignId={campaign.id} />
    </>
  );
}
