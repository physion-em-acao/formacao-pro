import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getNavItem } from "@/config/navigation";
import { requirePermission } from "@/lib/auth/session";
import {
  getIntegrationStatuses,
  type IntegrationState,
} from "@/lib/integrations/status";

const STATE_BADGE: Record<
  IntegrationState,
  {
    label: string;
    variant: "success" | "destructive" | "neutral" | "default" | "outline";
  }
> = {
  configured: { label: "Configurada", variant: "success" },
  missing_config: { label: "Configuração pendente", variant: "destructive" },
  planned: { label: "Planejada", variant: "neutral" },
};

export default function IntegrationsPage() {
  return (
    <AdminRoute>
      <IntegrationsContent />
    </AdminRoute>
  );
}

async function IntegrationsContent() {
  const item = getNavItem("/admin/integracoes");
  await requirePermission(item.permission);
  const statuses = getIntegrationStatuses();

  return (
    <>
      <PageHeader title={item.label} description={item.description} />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statuses.map((integration) => {
          const badge = STATE_BADGE[integration.state];

          return (
            <Card key={integration.id}>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{integration.name}</CardTitle>
                  <Badge variant={badge.variant}>{badge.label}</Badge>
                </div>
                <CardDescription>{integration.purpose}</CardDescription>
                <p className="text-sm text-muted-foreground">{integration.detail}</p>
              </CardHeader>
            </Card>
          );
        })}
      </section>
    </>
  );
}
