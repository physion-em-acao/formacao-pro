import { ClipboardCheck } from "lucide-react";
import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
import { EnrollmentForm } from "@/components/records/enrollment-form";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import { getEnrollment } from "@/lib/records/enrollments/queries";
import { listStudents } from "@/lib/records/students/queries";

export default function EditEnrollmentPage({
  params,
}: PageProps<"/admin/matriculas/[id]/editar">) {
  return (
    <AdminRoute>
      <EditEnrollmentContent params={params} />
    </AdminRoute>
  );
}

async function EditEnrollmentContent({
  params,
}: Pick<PageProps<"/admin/matriculas/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const [enrollment, students, courses] = await Promise.all([
    getEnrollment(id),
    listStudents(),
    listCourses(),
  ]);

  if (!enrollment) {
    notFound();
  }

  const detailHref = `/admin/matriculas/${enrollment.id}`;
  const subtitle = [enrollment.student?.full_name, enrollment.course?.name]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={ClipboardCheck} />}
        title="Editar matrícula"
        subtitle={subtitle || undefined}
        backHref={detailHref}
        backLabel="Voltar à matrícula"
      />
      <EnrollmentForm
        enrollment={enrollment}
        students={students.map((s) => ({
          id: s.id,
          full_name: s.full_name,
          email: s.email,
        }))}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
        backHref={detailHref}
      />
    </div>
  );
}
