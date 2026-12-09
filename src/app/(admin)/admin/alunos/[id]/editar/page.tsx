import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { StudentForm } from "@/components/records/student-form";
import { EditHeader } from "@/components/records/student-profile/edit-header";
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
    <div className="mx-auto w-full max-w-4xl pb-10">
      <EditHeader student={student} />
      <StudentForm student={student} backHref={`/admin/alunos/${student.id}`} />
    </div>
  );
}
