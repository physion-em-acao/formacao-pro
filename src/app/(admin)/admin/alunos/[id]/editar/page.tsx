import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { InitialsAvatar } from "@/components/admin/initials-avatar";
import { StudentForm } from "@/components/records/student-form";
import { requirePermission } from "@/lib/auth/session";
import { getStudent } from "@/lib/records/students/queries";

export default function EditStudentPage({
  params,
}: PageProps<"/admin/alunos/[id]/editar">) {
  return (
    <AdminRoute>
      <EditStudentContent params={params} />
    </AdminRoute>
  );
}

async function EditStudentContent({
  params,
}: Pick<PageProps<"/admin/alunos/[id]/editar">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const student = await getStudent(id);

  if (!student) {
    notFound();
  }

  return (
    <div className="pb-10">
      <EntityEditHeader
        leading={<InitialsAvatar name={student.full_name} size="lg" className="ring-4 ring-card" />}
        title="Editar cadastro"
        subtitle={`${student.full_name} · ${student.email}`}
        backHref={`/admin/alunos/${student.id}`}
        backLabel="Voltar ao perfil"
      />
      <StudentForm student={student} backHref={`/admin/alunos/${student.id}`} />
    </div>
  );
}
