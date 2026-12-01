import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function CampaignsPage() {
  return (
    <AdminShell
      title="Campanhas"
      description="Preparação de campanhas de e-mail com aprovação e envio manual."
    >
      <ModulePlaceholder
        moduleName="Campanhas de e-mail"
        nextSteps={[
          "Rascunhos locais em email_campaigns",
          "Fluxo draft → pending_approval → approved → sent",
          "Envio manual via Mailchimp após aprovação",
        ]}
      />
    </AdminShell>
  );
}
