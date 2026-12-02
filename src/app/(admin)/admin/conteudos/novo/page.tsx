import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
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
    <>
      <PageHeader
        title="Novo conteúdo"
        description="Cadastre aulas, materiais ou arquivos vinculados a um lançamento."
      />
      <ContentCreateForm
        releases={releases.map((release) => ({
          id: release.id,
          title: `${release.title} (${release.course?.name ?? "curso"})`,
        }))}
      />
    </>
  );
}
