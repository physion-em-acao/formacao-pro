import {
  GraduationCap,
  Radio,
  Send,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard } from "@/components/admin/metric-card";
import { PageHeader } from "@/components/admin/page-header";
import { ActivityDonutChart } from "@/components/charts/activity-donut-chart";
import { EnrollmentsByCourseChart } from "@/components/charts/enrollments-by-course-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/permissions";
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

export default function DashboardPage() {
  return (
    <AdminRoute>
      <DashboardContent />
    </AdminRoute>
  );
}

async function DashboardContent() {
  const session = await requirePermission("records:view");
  const firstName = (session.fullName ?? session.email).split(" ")[0];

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

  const activityTotal =
    upcomingLives + pendingRecordings + awaitingCampaigns + sentCampaigns;

  return (
    <>
      <PageHeader
        title={`Olá, ${firstName}`}
        description="Visão geral de alunos, lives, gravações e campanhas."
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <MetricCard
          label="Alunos ativos"
          value={activeStudents}
          icon={Users}
        />
        <MetricCard
          label="Matrículas ativas"
          value={activeEnrollments}
          icon={GraduationCap}
        />
        <MetricCard
          label="Próximas lives"
          value={upcomingLives}
          icon={Radio}
        />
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
          description="Distribuição atual das matrículas ativas."
        >
          <div className="p-4">
            <EnrollmentsByCourseChart data={byCourse} />
          </div>
        </DataPanel>

        <DataPanel
          title="Atividade operacional"
          description="Lives, gravações e campanhas."
        >
          <div className="space-y-4 p-4">
            <ActivityDonutChart
              centerLabel="Itens"
              centerValue={activityTotal}
              data={[
                {
                  name: "Próximas lives",
                  value: upcomingLives,
                  color: "var(--accent-primary)",
                },
                {
                  name: "Gravações pendentes",
                  value: pendingRecordings,
                  color: "var(--success)",
                },
                {
                  name: "Campanhas aguardando",
                  value: awaitingCampaigns,
                  color: "var(--warning)",
                },
                {
                  name: "Campanhas enviadas",
                  value: sentCampaigns,
                  color: "var(--info)",
                },
              ]}
            />
            <ul className="space-y-2">
              {byCourse.slice(0, 4).map((item) => (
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
            </ul>
          </div>
        </DataPanel>
      </section>

      {can(session.role, "integrations:manage") ? (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">
            Verifique a configuração das integrações.
          </p>
          <Button
            variant="secondary"
            size="sm"
            render={<Link href="/admin/integracoes" />}
          >
            Integrações
          </Button>
        </div>
      ) : null}
    </>
  );
}
