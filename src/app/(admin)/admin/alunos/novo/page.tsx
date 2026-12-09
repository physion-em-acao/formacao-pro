import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { StudentForm } from "@/components/records/student-form";
import { requirePermission } from "@/lib/auth/session";

export default function NewStudentPage() {
  return (
    <AdminRoute>
      <NewStudentContent />
    </AdminRoute>
  );
}

async function NewStudentContent() {
  await requirePermission("records:view");

  return (
    <div className="mx-auto w-full max-w-4xl pb-10">
      <PageHeader
        title="Novo aluno"
        description="Cadastre um aluno manualmente."
      />
      <StudentForm />
    </div>
  );
}
