import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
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
    <>
      <PageHeader
        title="Nova campanha"
        description="Cria rascunho local. O envio automático pelo sistema está desabilitado."
      />
      <CampaignForm />
    </>
  );
}
