import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { RulesForm } from "@/components/releases/rules-form";
import { requirePermission } from "@/lib/auth/session";
import { listCommunicationRules } from "@/lib/releases/queries";

export default function SettingsPage() {
  return (
    <AdminRoute>
      <SettingsContent />
    </AdminRoute>
  );
}

async function SettingsContent() {
  await requirePermission("settings:manage");
  const rules = await listCommunicationRules();

  return (
    <>
      <PageHeader
        title="Configurações"
        description="Antecedência das comunicações (não fixa no código) e preferências gerais."
      />
      <RulesForm rules={rules} />
    </>
  );
}
