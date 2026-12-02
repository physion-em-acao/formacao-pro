import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { ReleaseForm } from "@/components/releases/release-form";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";

export default function NewReleasePage() {
  return (
    <AdminRoute>
      <NewReleaseContent />
    </AdminRoute>
  );
}

async function NewReleaseContent() {
  await requirePermission("records:view");
  const courses = await listCourses();

  return (
    <>
      <PageHeader
        title="Novo lançamento"
        description="As quatro comunicações serão planejadas automaticamente pelas regras configuráveis."
      />
      <ReleaseForm courses={courses.map((c) => ({ id: c.id, name: c.name }))} />
    </>
  );
}
