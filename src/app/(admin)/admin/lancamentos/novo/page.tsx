import { CalendarDays } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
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
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={CalendarDays} />}
        title="Novo lançamento"
        subtitle="As quatro comunicações serão planejadas automaticamente pelas regras configuráveis."
        backHref="/admin/lancamentos"
        backLabel="Voltar para lançamentos"
      />
      <ReleaseForm courses={courses.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
