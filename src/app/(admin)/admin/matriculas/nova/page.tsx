import { ClipboardCheck } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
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
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={ClipboardCheck} />}
        title="Nova matrícula"
        subtitle="Vincule um aluno a um curso com status específico."
        backHref="/admin/matriculas"
        backLabel="Voltar às matrículas"
      />
      <EnrollmentForm
        students={students.map((s) => ({
          id: s.id,
          full_name: s.full_name,
          email: s.email,
        }))}
        courses={courses.map((c) => ({ id: c.id, name: c.name }))}
        backHref="/admin/matriculas"
      />
    </div>
  );
}
