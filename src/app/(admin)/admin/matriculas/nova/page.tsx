import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { EnrollmentForm } from "@/components/records/enrollment-form";
import { requirePermission } from "@/lib/auth/session";
import { listCourses } from "@/lib/records/courses/queries";
import { listStudents } from "@/lib/records/students/queries";

export default function NewEnrollmentPage() {
  return (
    <AdminRoute>
      <NewEnrollmentContent />
    </AdminRoute>
  );
}

async function NewEnrollmentContent() {
  await requirePermission("records:view");
  const [students, courses] = await Promise.all([listStudents(), listCourses()]);

  return (
    <>
      <PageHeader
        title="Nova matrícula"
        description="Vincule um aluno a um curso com status específico."
      />
      <EnrollmentForm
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
