import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function CoursesPage() {
  return (
    <AdminShell
      title="Cursos"
      description="Catálogo de cursos com vínculo opcional a produtos Eduzz."
    >
      <ModulePlaceholder
        moduleName="Gestão de cursos"
        nextSteps={[
          "CRUD tipado sobre a tabela courses",
          "Slug único e status ativo/inativo",
          "Mapeamento eduzz_product_id por curso",
        ]}
      />
    </AdminShell>
  );
}
