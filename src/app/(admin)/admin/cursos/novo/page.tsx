import { BookOpen } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { CourseForm } from "@/components/records/course-form";
import { requirePermission } from "@/lib/auth/session";

export default function NewCoursePage() {
  return (
    <AdminRoute>
      <NewCourseContent />
    </AdminRoute>
  );
}

async function NewCourseContent() {
  await requirePermission("records:view");

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={BookOpen} />}
        title="Novo curso"
        subtitle="Cadastre um curso do catálogo."
        backHref="/admin/cursos"
        backLabel="Voltar para cursos"
      />
      <CourseForm />
    </div>
  );
}
