import { Send } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { CampaignForm } from "@/components/campaigns/campaign-form";
import { requirePermission } from "@/lib/auth/session";

export default function NewCampaignPage() {
  return (
    <AdminRoute>
      <NewCampaignContent />
    </AdminRoute>
  );
}

async function NewCampaignContent() {
  await requirePermission("records:view");

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={Send} />}
        title="Nova campanha"
        subtitle="Cria rascunho local. O envio automático pelo sistema está desabilitado."
        backHref="/admin/campanhas"
        backLabel="Voltar para campanhas"
      />
      <CampaignForm />
    </div>
  );
}
