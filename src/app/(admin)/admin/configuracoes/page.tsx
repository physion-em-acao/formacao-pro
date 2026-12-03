import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { RulesForm } from "@/components/releases/rules-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { can } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import {
  getIntegrationStatuses,
  type IntegrationState,
} from "@/lib/integrations/status";
import { listCommunicationRules } from "@/lib/releases/queries";

const STATE_BADGE: Record<
  IntegrationState,
  {
    label: string;
    variant: "success" | "destructive" | "neutral";
  }
> = {
  configured: { label: "Configurada", variant: "success" },
  missing_config: { label: "Configuração pendente", variant: "destructive" },
  planned: { label: "Planejada", variant: "neutral" },
};

export default function SettingsPage() {
  return (
    <AdminRoute>
      <SettingsContent />
    </AdminRoute>
  );
}

async function SettingsContent() {
  const session = await requirePermission("settings:manage");
  const rules = await listCommunicationRules();
  const showIntegrations = can(session.role, "integrations:manage");
  const statuses = showIntegrations ? getIntegrationStatuses() : [];

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Comunicações, integrações e preferências gerais do painel."
      />

      <DataPanel
        title="Comunicações dos lançamentos"
        description="Antecedência das comunicações (não fixa no código)."
      >
        <div className="p-4">
          <RulesForm rules={rules} />
        </div>
      </DataPanel>

      {showIntegrations ? (
        <section className="mt-6">
          <DataPanel
            title="Integrações"
            description="Situação da configuração de Supabase, Mailchimp, Eduzz e WhatsApp."
          >
            <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {statuses.map((integration) => {
                const badge = STATE_BADGE[integration.state];

                return (
                  <Card key={integration.id} size="sm">
                    <CardHeader className="gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base">
                          {integration.name}
                        </CardTitle>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <CardDescription>{integration.purpose}</CardDescription>
                      <p className="text-sm text-muted-foreground">
                        {integration.detail}
                      </p>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          </DataPanel>
        </section>
      ) : null}
    </>
  );
}
