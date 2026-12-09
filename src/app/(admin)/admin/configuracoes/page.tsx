import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { PushNotificationsCard } from "@/components/push/push-notifications-card";
import { RulesForm } from "@/components/releases/rules-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { OwnProfileForm } from "@/components/users/own-profile-form";
import { Badge } from "@/components/ui/badge";
import { can } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/session";
import {
  getIntegrationStatuses,
  type IntegrationState,
} from "@/lib/integrations/status";
import { getVapidConfig } from "@/lib/push/config";
import { canReceiveSalePush } from "@/lib/push/roles";
import { listCommunicationRules } from "@/lib/releases/queries";
import { getOwnLastSignInAt, getUser } from "@/lib/users/queries";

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
  const session = await requireAdmin();
  const canManageSettings = can(session.role, "settings:manage");
  const [profile, lastSignInAt, rules] = await Promise.all([
    getUser(session.userId),
    getOwnLastSignInAt(),
    canManageSettings ? listCommunicationRules() : [],
  ]);
  const showIntegrations = can(session.role, "integrations:manage");
  const statuses = showIntegrations ? getIntegrationStatuses() : [];
  const showSalePush = canReceiveSalePush(session.role);
  const vapidPublicKey = showSalePush ? (getVapidConfig()?.publicKey ?? null) : null;

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Seu perfil, aparência e preferências gerais do painel."
      />

      {profile ? (
        <DataPanel
          title="Meu perfil"
          description="Seus dados de acesso. Campos bloqueados são gerenciados pela administração."
        >
          <OwnProfileForm profile={profile} lastSignInAt={lastSignInAt} />
        </DataPanel>
      ) : null}

      <section className={profile ? "mt-6" : undefined}>
        <DataPanel
          title="Aparência"
          description="Tema da interface neste aparelho. “Sistema” acompanha o celular ou computador."
        >
          <div className="p-4 lg:p-5">
            <ThemeToggle className="w-full sm:max-w-md" />
          </div>
        </DataPanel>
      </section>

      {canManageSettings ? (
        <section className="mt-6">
          <DataPanel
            title="Comunicações dos lançamentos"
            description="Antecedência das comunicações (não fixa no código)."
          >
            <div className="p-4 lg:p-5">
              <RulesForm rules={rules} />
            </div>
          </DataPanel>
        </section>
      ) : null}

      {showSalePush ? (
        <section className="mt-6">
          <DataPanel
            title="Notificações no celular"
            description="Avisos de novas vendas e renovações pagas na Eduzz, por aparelho."
          >
            <div className="p-4 lg:p-5">
              <PushNotificationsCard publicKey={vapidPublicKey} />
            </div>
          </DataPanel>
        </section>
      ) : null}

      {showIntegrations ? (
        <section className="mt-6">
          <DataPanel
            title="Integrações"
            description="Situação da configuração de Supabase, Mailchimp, Eduzz e WhatsApp."
          >
            <ul className="divide-y divide-border-subtle">
              {statuses.map((integration) => {
                const badge = STATE_BADGE[integration.state];

                return (
                  <li
                    key={integration.id}
                    className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">
                          {integration.name}
                        </h3>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {integration.purpose}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {integration.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </DataPanel>
        </section>
      ) : null}
    </>
  );
}
