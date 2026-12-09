import { AlertTriangle, Send } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { EntityHero, EntityIcon, type EntityDetail } from "@/components/admin/entity/entity-hero";
import { CampaignActions } from "@/components/campaigns/campaign-actions";
import { HtmlPreview } from "@/components/campaigns/html-preview";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { requirePermission } from "@/lib/auth/session";
import { getCampaign } from "@/lib/campaigns/queries";
import {
  CAMPAIGN_STATUS_BADGE_VARIANTS,
  CAMPAIGN_STATUS_LABELS,
} from "@/lib/campaigns/schemas";
import { formatDateSaoPaulo, formatDateTimePtBr } from "@/lib/records/students/format";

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

  const details: EntityDetail[] = [
    { label: "Assunto", value: campaign.subject, title: campaign.subject },
    { label: "Audiência (tag)", value: campaign.audience_tag || "—" },
    {
      label: "ID Mailchimp",
      value: campaign.mailchimp_campaign_id || "—",
      title: campaign.mailchimp_campaign_id ?? undefined,
    },
    { label: "Criada em", value: formatDateSaoPaulo(campaign.created_at) },
    { label: "Atualizada em", value: formatDateSaoPaulo(campaign.updated_at) },
  ];
  if (campaign.sent_at) {
    details.push({ label: "Enviada em", value: formatDateTimePtBr(campaign.sent_at) });
  }

  return (
    <div className="mx-auto mb-10 w-full max-w-5xl">
      <EntityHero
        leading={<EntityIcon icon={Send} />}
        eyebrow={campaign.subject}
        title={campaign.name}
        badges={
          <Badge variant={CAMPAIGN_STATUS_BADGE_VARIANTS[campaign.status]}>
            {CAMPAIGN_STATUS_LABELS[campaign.status]}
          </Badge>
        }
        details={details}
      />

      <div className="space-y-6">
        {campaign.error_message ? (
          <Alert variant="destructive">
            <AlertTriangle />
            <AlertTitle>Erro na campanha</AlertTitle>
            <AlertDescription>{campaign.error_message}</AlertDescription>
          </Alert>
        ) : null}

        <DataPanel
          title="Ações"
          description="Revise o conteúdo e prepare o rascunho. O envio final é feito manualmente no Mailchimp."
        >
          <div className="px-4 py-4">
            <CampaignActions campaignId={campaign.id} />
          </div>
        </DataPanel>

        <DataPanel title="Prévia do e-mail">
          <div className="p-4">
            <HtmlPreview html={campaign.html_body} />
          </div>
        </DataPanel>
      </div>
    </div>
  );
}
