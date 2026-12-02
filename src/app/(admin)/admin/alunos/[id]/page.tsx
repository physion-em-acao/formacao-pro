import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { StudentForm } from "@/components/records/student-form";
import { requirePermission } from "@/lib/auth/session";
import { getStudent } from "@/lib/records/students/queries";

export default function EditStudentPage({
  params,
}: PageProps<"/admin/alunos/[id]">) {
  return (
    <AdminRoute>
      <EditStudentContent params={params} />
    </AdminRoute>
  );
}

async function EditStudentContent({
  params,
}: Pick<PageProps<"/admin/alunos/[id]">, "params">) {
  await requirePermission("records:view");
  const { id } = await params;
  const student = await getStudent(id);

  if (!student) {
    notFound();
  }

  return (
    <>
      <PageHeader
        title={student.full_name}
        description="Atualize os dados e preferências de comunicação do aluno."
      />
      <StudentForm student={student} />
    </>
  );
}
