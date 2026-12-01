import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function EnrollmentsPage() {
  return (
    <AdminShell
      title="Matrículas"
      description="Controle de acesso aluno-curso e estados de matrícula."
    >
      <ModulePlaceholder
        moduleName="Gestão de matrículas"
        nextSteps={[
          "CRUD tipado sobre enrollments",
          "Estados: pending, active, cancelled, completed, expired",
          "Criação automática via webhook Eduzz",
        ]}
      />
    </AdminShell>
  );
}
