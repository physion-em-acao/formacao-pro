import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { EnrollmentForm } from "@/components/records/enrollment-form";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import { getEnrollment } from "@/lib/records/enrollments/queries";
import { listStudents } from "@/lib/records/students/queries";

export default function EditEnrollmentPage({
  params,
}: PageProps<"/admin/matriculas/[id]">) {
  return (
    <AdminRoute>
      <EditEnrollmentContent params={params} />
    </AdminRoute>
  );
}

async function EditEnrollmentContent({
  params,
}: Pick<PageProps<"/admin/matriculas/[id]">, "params">) {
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

  return (
    <>
      <PageHeader
        title="Editar matrícula"
        description="Atualize o status da matrícula neste curso."
      />
      <EnrollmentForm
        enrollment={enrollment}
        students={students.map((s) => ({
          id: s.id,
          full_name: s.full_name,
          email: s.email,
        }))}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
      />
    </>
  );
}
