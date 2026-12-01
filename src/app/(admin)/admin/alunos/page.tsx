import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function StudentsPage() {
  return (
    <AdminShell
      title="Alunos"
      description="Gestão de alunos sincronizados com Eduzz e matrículas locais."
    >
      <ModulePlaceholder
        moduleName="Gestão de alunos"
        nextSteps={[
          "CRUD tipado sobre a tabela students",
          "Busca por e-mail, nome e ID Eduzz",
          "Histórico de matrículas por aluno",
        ]}
      />
    </AdminShell>
  );
}
