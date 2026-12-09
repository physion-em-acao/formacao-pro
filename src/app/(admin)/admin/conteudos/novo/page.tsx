import { Library } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { ContentCreateForm } from "@/components/releases/content-form";
import { requirePermission } from "@/lib/auth/session";
import { listMonthlyReleases } from "@/lib/releases/queries";

export default function NewContentPage() {
  return (
    <AdminRoute>
      <NewContentContent />
    </AdminRoute>
  );
}

async function NewContentContent() {
  await requirePermission("records:view");
  const releases = await listMonthlyReleases();

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={Library} />}
        title="Novo conteúdo"
        subtitle="Cadastre aulas, materiais ou arquivos vinculados a um lançamento."
        backHref="/admin/conteudos"
        backLabel="Voltar para conteúdos"
      />
      <ContentCreateForm
        releases={releases.map((release) => ({
          id: release.id,
          title: `${release.title} (${release.course?.name ?? "curso"})`,
        }))}
      />
    </div>
  );
}
