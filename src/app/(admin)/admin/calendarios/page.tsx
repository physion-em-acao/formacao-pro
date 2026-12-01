import { AdminShell } from "@/components/admin/admin-shell";
import { ModulePlaceholder } from "@/components/admin/module-placeholder";

export default function CalendarsPage() {
  return (
    <AdminShell
      title="Calendários"
      description="Calendários independentes de lives mensais por curso."
    >
      <ModulePlaceholder
        moduleName="Calendários de lives"
        nextSteps={[
          "Um calendário por curso (live_calendars)",
          "Eventos mensais em live_events",
          "Timezone e links de reunião por evento",
        ]}
      />
    </AdminShell>
  );
}
