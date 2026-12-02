import {
  GraduationCap,
  Radio,
  Send,
  Users,
  Video,
} from "lucide-react";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard } from "@/components/admin/metric-card";
import { PageHeader } from "@/components/admin/page-header";
import { ActivityDonutChart } from "@/components/charts/activity-donut-chart";
import { EnrollmentsByCourseChart } from "@/components/charts/enrollments-by-course-chart";
import { Badge } from "@/components/ui/badge";
import { requirePermission } from "@/lib/auth/session";
import {
  countAwaitingCampaigns,
  countSentCampaigns,
} from "@/lib/campaigns/queries";
import { countActiveEnrollmentsByCourse } from "@/lib/records/courses/queries";
import { countActiveEnrollments } from "@/lib/records/enrollments/queries";
import { countActiveStudents } from "@/lib/records/students/queries";
import {
  countPendingRecordings,
  countUpcomingLives,
} from "@/lib/releases/queries";

export default function ReportsPage() {
  return (
    <AdminRoute>
      <ReportsContent />
    </AdminRoute>
  );
}

async function ReportsContent() {
  await requirePermission("records:view");
  const [
    activeStudents,
    activeEnrollments,
    byCourse,
    upcomingLives,
    pendingRecordings,
    awaitingCampaigns,
    sentCampaigns,
  ] = await Promise.all([
    countActiveStudents(),
    countActiveEnrollments(),
    countActiveEnrollmentsByCourse(),
    countUpcomingLives(),
    countPendingRecordings(),
    countAwaitingCampaigns(),
    countSentCampaigns(),
  ]);

  return (
    <>
      <PageHeader
        title="Relatórios"
        description="Indicadores locais. Métricas do Mailchimp só aparecem após sincronização real com a API."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <MetricCard label="Alunos ativos" value={activeStudents} icon={Users} />
        <MetricCard
          label="Matrículas ativas"
          value={activeEnrollments}
          icon={GraduationCap}
        />
        <MetricCard label="Próximas lives" value={upcomingLives} icon={Radio} />
        <MetricCard
          label="Gravações pendentes"
          value={pendingRecordings}
          icon={Video}
        />
        <MetricCard
          label="Campanhas aguardando"
          value={awaitingCampaigns}
          icon={Send}
        />
        <MetricCard
          label="Campanhas enviadas"
          value={sentCampaigns}
          icon={Send}
        />
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <DataPanel
          title="Matrículas ativas por curso"
          description="Comparativo visual entre cursos."
        >
          <div className="p-4">
            <EnrollmentsByCourseChart data={byCourse} />
          </div>
        </DataPanel>

        <DataPanel
          title="Campanhas"
          description="Aguardando versus enviadas."
        >
          <div className="space-y-4 p-4">
            <ActivityDonutChart
              centerLabel="Campanhas"
              centerValue={awaitingCampaigns + sentCampaigns}
              data={[
                {
                  name: "Aguardando",
                  value: awaitingCampaigns,
                  color: "var(--accent-primary)",
                },
                {
                  name: "Enviadas",
                  value: sentCampaigns,
                  color: "var(--success)",
                },
              ]}
            />
            <ul className="space-y-2">
              {byCourse.map((item) => (
                <li
                  key={item.course_id}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="truncate text-muted-foreground">
                    {item.course_name}
                  </span>
                  <Badge variant="secondary">{item.total}</Badge>
                </li>
              ))}
              {byCourse.length === 0 ? (
                <li className="text-sm text-muted-foreground">
                  Nenhum curso com matrícula ativa.
                </li>
              ) : null}
            </ul>
          </div>
        </DataPanel>
      </section>
    </>
  );
}
