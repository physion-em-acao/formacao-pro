import { UserPlus } from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { EntityEditHeader } from "@/components/admin/entity/entity-edit-header";
import { EntityIcon } from "@/components/admin/entity/entity-hero";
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
    <div className="pb-10">
      <EntityEditHeader
        leading={<EntityIcon icon={UserPlus} />}
        title="Novo aluno"
        subtitle="Cadastre um aluno manualmente."
        backHref="/admin/alunos"
        backLabel="Voltar para alunos"
      />
      <StudentForm />
    </div>
  );
}
