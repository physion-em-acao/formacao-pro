import { AdminRoute } from "@/components/admin/admin-route";
import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { PageHeader } from "@/components/admin/page-header";
import { PushNotificationsCard } from "@/components/push/push-notifications-card";
import { RulesForm } from "@/components/releases/rules-form";
import { IntegrationsPanel } from "@/components/settings/integrations-panel";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { OwnProfileForm } from "@/components/users/own-profile-form";
import { can } from "@/lib/auth/permissions";
import { requireAdmin } from "@/lib/auth/session";
import { getVapidConfig } from "@/lib/push/config";
import { canReceiveSalePush } from "@/lib/push/roles";
import { listCommunicationRules } from "@/lib/releases/queries";
import { cn } from "@/lib/utils";
import { getOwnLastSignInAt, getUser } from "@/lib/users/queries";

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
  const showIntegrations = can(session.role, "integrations:manage");
  const showSalePush = canReceiveSalePush(session.role);
  const showAdministration = canManageSettings || showIntegrations;

  const [profile, lastSignInAt, rules] = await Promise.all([
    getUser(session.userId),
    getOwnLastSignInAt(),
    canManageSettings ? listCommunicationRules() : [],
  ]);
  const vapidPublicKey = showSalePush ? (getVapidConfig()?.publicKey ?? null) : null;

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Sua conta, preferências deste aparelho e regras do painel."
      />

      <div className="flex flex-col gap-8">
        <DashboardSection
          title="Sua conta"
          description="Seus dados de acesso e preferências deste aparelho."
        >
          <div className="flex flex-col gap-4">
            {profile ? (
              <DataPanel
                title="Meu perfil"
                description="Campos bloqueados são gerenciados pela administração."
              >
                <OwnProfileForm profile={profile} lastSignInAt={lastSignInAt} />
              </DataPanel>
            ) : null}

            <div className={cn("grid gap-4", showSalePush && "lg:grid-cols-2")}>
              {showSalePush ? (
                <DataPanel
                  title="Notificações no celular"
                  description="Avisos de novas vendas e renovações pagas na Eduzz."
                >
                  <div className="p-4 lg:p-5">
                    <PushNotificationsCard publicKey={vapidPublicKey} />
                  </div>
                </DataPanel>
              ) : null}

              <DataPanel
                title="Aparência"
                description="“Sistema” acompanha o tema do celular ou computador."
              >
                <div className="p-4 lg:p-5">
                  <ThemeToggle className={cn("w-full", !showSalePush && "sm:max-w-md")} />
                </div>
              </DataPanel>
            </div>
          </div>
        </DashboardSection>

        {showAdministration ? (
          <DashboardSection
            title="Administração do painel"
            description="Regras que valem para toda a equipe."
          >
            <div className="flex flex-col gap-4">
              {canManageSettings ? (
                <DataPanel
                  title="Comunicações dos lançamentos"
                  description="Antecedência de cada comunicação em relação à live."
                >
                  <div className="p-4 lg:p-5">
                    <RulesForm rules={rules} />
                  </div>
                </DataPanel>
              ) : null}

              {showIntegrations ? <IntegrationsPanel /> : null}
            </div>
          </DashboardSection>
        ) : null}
      </div>
    </>
  );
}
