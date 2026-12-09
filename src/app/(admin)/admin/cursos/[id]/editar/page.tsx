import { BookOpen } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { CourseForm } from "@/components/records/course-form";
import { requirePermission } from "@/lib/auth/session";
import { getCourse } from "@/lib/records/courses/queries";

export default function EditCoursePage({
  params,
}: PageProps<"/admin/cursos/[id]/editar">) {
  return (
    <AdminRoute>
      <EditCourseContent params={params} />
    </AdminRoute>
  );
}

async function EditCourseContent({
  params,
}: Pick<PageProps<"/admin/cursos/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const course = await getCourse(id);

  if (!course) {
    notFound();
  }

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={BookOpen} />}
        title="Editar curso"
        subtitle={course.name}
        backHref={`/admin/cursos/${course.id}`}
        backLabel="Voltar ao curso"
      />
      <CourseForm course={course} backHref={`/admin/cursos/${course.id}`} />
    </div>
  );
}
