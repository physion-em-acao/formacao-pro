import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function RecordingsPage() {
  return (
    <AdminShell
      title="Gravações"
      description="Biblioteca de gravações e conteúdos vinculados aos cursos."
    >
      <ModulePlaceholder
        moduleName="Gestão de gravações"
        nextSteps={[
          "CRUD tipado sobre recordings",
          "Vínculo opcional com live_events",
          "Fluxo draft → published → archived",
        ]}
      />
    </AdminShell>
  );
}
