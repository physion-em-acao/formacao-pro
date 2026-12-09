import { DataPanel } from "@/components/admin/data-panel";
import { Badge } from "@/components/ui/badge";
import {
  getIntegrationStatuses,
  type IntegrationState,
} from "@/lib/integrations/status";

const STATE_BADGE: Record<
  IntegrationState,
  { label: string; variant: "success" | "destructive" | "neutral" }
> = {
  configured: { label: "Configurada", variant: "success" },
  missing_config: { label: "Configuração pendente", variant: "destructive" },
  planned: { label: "Planejada", variant: "neutral" },
};

/** Diagnóstico (somente leitura) das integrações do servidor. */
export function IntegrationsPanel() {
  const statuses = getIntegrationStatuses();

  return (
    <DataPanel
      title="Integrações"
      description="Situação da configuração de Supabase, Mailchimp, Eduzz e WhatsApp."
    >
      <ul className="divide-y divide-border-subtle">
        {statuses.map((integration) => {
          const badge = STATE_BADGE[integration.state];

          return (
            <li key={integration.id} className="space-y-1 px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {integration.name}
                </h3>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{integration.purpose}</p>
              <p className="text-sm text-muted-foreground">{integration.detail}</p>
            </li>
          );
        })}
      </ul>
    </DataPanel>
  );
}
