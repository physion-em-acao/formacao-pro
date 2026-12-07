import {
  AlertTriangle,
  Banknote,
  CalendarRange,
  CircleSlash,
  Clock3,
  Radio,
  Send,
  Users,
  Video,
} from "lucide-react";
import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { DashboardSection } from "@/components/admin/dashboard-section";
import { DataPanel } from "@/components/admin/data-panel";
import { MetricCard } from "@/components/admin/metric-card";
import { PageHeader } from "@/components/admin/page-header";
import { ActivityDonutChart } from "@/components/charts/activity-donut-chart";
import { EnrollmentEvolutionChart } from "@/components/charts/enrollment-evolution-chart";
import { EnrollmentsByCourseChart } from "@/components/charts/enrollments-by-course-chart";
import { SalesOriginChart } from "@/components/charts/sales-origin-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/auth/permissions";
import { requirePermission } from "@/lib/auth/session";
import {
  countAwaitingCampaigns,
  countSentCampaigns,
} from "@/lib/campaigns/queries";
import { countActiveEnrollmentsByCourse } from "@/lib/records/courses/queries";
import { getEnrollmentEvolution } from "@/lib/records/enrollments/evolution";
import {
  countEnrollmentsByStatus,
  countStudentsByEnrollmentStatus,
} from "@/lib/records/enrollments/queries";
import {
  getSalesByOrigin,
  getSalesTotals,
} from "@/lib/records/enrollments/sales";
import { formatSaleBrl } from "@/lib/records/enrollments/sales-types";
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
  const canViewSales = can(session.role, "sales:view");
  const canManageSettings = can(session.role, "settings:manage");

  const [
    studentsByStatus,
    enrollmentsByStatus,
    salesTotals,
    salesByOrigin,
    byCourse,
    enrollmentEvolution,
    upcomingLives,
    pendingRecordings,
    awaitingCampaigns,
    sentCampaigns,
  ] = await Promise.all([
    countStudentsByEnrollmentStatus(),
    countEnrollmentsByStatus(),
    canViewSales ? getSalesTotals() : Promise.resolve(null),
    canViewSales ? getSalesByOrigin() : Promise.resolve([]),
    countActiveEnrollmentsByCourse(),
    getEnrollmentEvolution(),
    countUpcomingLives(),
    countPendingRecordings(),
    countAwaitingCampaigns(),
    countSentCampaigns(),
  ]);

  const attentionTotal =
    studentsByStatus.expired +
    studentsByStatus.cancelled +
    studentsByStatus.pending;
  const opsQueue = [
    {
      label: "Próximas lives",
      value: upcomingLives,
      href: "/admin/lancamentos",
      tone: "default" as const,
      icon: Radio,
    },
    {
      label: "Gravações pendentes",
      value: pendingRecordings,
      href: "/admin/lancamentos",
      tone: "warning" as const,
      icon: Video,
    },
    {
      label: "Campanhas aguardando",
      value: awaitingCampaigns,
      href: "/admin/campanhas",
      tone: "warning" as const,
      icon: Send,
    },
    {
      label: "Campanhas enviadas",
      value: sentCampaigns,
      href: "/admin/campanhas",
      tone: "success" as const,
      icon: Send,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Olá, ${firstName}`}
        description={
          canViewSales
            ? "Receita, saúde da base e o que precisa de atenção hoje."
            : "Saúde da base e o que precisa de atenção hoje."
        }
        actions={
          canManageSettings ? (
            <Button
              variant="secondary"
              render={<Link href="/admin/configuracoes" />}
            >
              Configurações
            </Button>
          ) : null
        }
      />

      {canViewSales && salesTotals ? (
        <DashboardSection
          title="Receita"
          description="Valores e origem sincronizados das vendas Eduzz."
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <MetricCard
                label="Total de vendas"
                value={formatSaleBrl(salesTotals.totalCents)}
                icon={Banknote}
                tone="default"
                emphasis
              />
              <MetricCard
                label="Vendas do mês"
                value={formatSaleBrl(salesTotals.monthCents)}
                icon={CalendarRange}
                tone="success"
                emphasis
              />
            </div>
            <DataPanel className="overflow-hidden border-border-subtle/80 bg-gradient-to-b from-card to-bg-secondary/40">
              <SalesOriginChart data={salesByOrigin} />
            </DataPanel>
          </div>
        </DashboardSection>
      ) : null}

      <DashboardSection
        title="Base de alunos"
        description={
          attentionTotal > 0
            ? `${attentionTotal} precisam de acompanhamento.`
            : "Base em dia — sem pendências críticas."
        }
        action={
          <Button variant="ghost" render={<Link href="/admin/alunos" />}>
            Ver alunos
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <MetricCard
            label="Ativos"
            value={studentsByStatus.active}
            icon={Users}
            tone="success"
            href="/admin/alunos?matricula=active"
          />
          <MetricCard
            label="Em atraso"
            value={studentsByStatus.expired}
            icon={AlertTriangle}
            tone="warning"
            href="/admin/alunos?matricula=expired"
          />
          <MetricCard
            label="Cancelados"
            value={studentsByStatus.cancelled}
            icon={CircleSlash}
            tone="danger"
            href="/admin/alunos?matricula=cancelled"
          />
          <MetricCard
            label="Pendentes"
            value={studentsByStatus.pending}
            icon={Clock3}
            tone="info"
            href="/admin/alunos?matricula=pending"
          />
        </div>
      </DashboardSection>

      <DashboardSection
        title="Tendência"
        description="Vendas pagas da Eduzz, separando nova adesão e renovação."
      >
        <DataPanel className="overflow-hidden border-border-subtle/80 bg-gradient-to-b from-card to-bg-secondary/40">
          <EnrollmentEvolutionChart series={enrollmentEvolution} />
        </DataPanel>
      </DashboardSection>

      <div className="grid items-stretch gap-6 xl:grid-cols-[1.35fr_1fr]">
        <DashboardSection
          className="h-full"
          title="Por curso"
          description="Matrículas ativas em cada formação."
        >
          <DataPanel className="h-full">
            <div className="flex h-full min-h-[22rem] flex-col p-4 pt-2">
              <div className="min-h-0 flex-1">
                <EnrollmentsByCourseChart data={byCourse} />
              </div>
            </div>
          </DataPanel>
        </DashboardSection>

        <DashboardSection
          className="h-full"
          title="Mix de status"
          description="Composição atual das matrículas."
        >
          <DataPanel className="h-full">
            <div className="flex h-full min-h-[22rem] flex-col p-4">
              <div className="flex min-h-0 flex-1 items-center justify-center">
                <ActivityDonutChart
                  centerLabel="Total"
                  centerValue={
                    enrollmentsByStatus.active +
                    enrollmentsByStatus.expired +
                    enrollmentsByStatus.cancelled +
                    enrollmentsByStatus.pending +
                    enrollmentsByStatus.completed
                  }
                  data={[
                    {
                      name: "Ativas",
                      value: enrollmentsByStatus.active,
                      color: "var(--success)",
                    },
                    {
                      name: "Em atraso",
                      value: enrollmentsByStatus.expired,
                      color: "var(--warning)",
                    },
                    {
                      name: "Canceladas",
                      value: enrollmentsByStatus.cancelled,
                      color: "var(--destructive)",
                    },
                    {
                      name: "Pendentes",
                      value: enrollmentsByStatus.pending,
                      color: "var(--info)",
                    },
                    {
                      name: "Concluídas",
                      value: enrollmentsByStatus.completed,
                      color: "var(--accent-primary)",
                    },
                  ]}
                />
              </div>
              <ul className="mt-4 grid shrink-0 grid-cols-2 gap-2 text-sm">
                <li className="flex items-center justify-between gap-2 rounded-xl bg-surface/60 px-3 py-2">
                  <span className="text-muted-foreground">Ativas</span>
                  <Badge variant="success">{enrollmentsByStatus.active}</Badge>
                </li>
                <li className="flex items-center justify-between gap-2 rounded-xl bg-surface/60 px-3 py-2">
                  <span className="text-muted-foreground">Atraso</span>
                  <Badge variant="warning">{enrollmentsByStatus.expired}</Badge>
                </li>
                <li className="flex items-center justify-between gap-2 rounded-xl bg-surface/60 px-3 py-2">
                  <span className="text-muted-foreground">Cancel.</span>
                  <Badge variant="destructive">
                    {enrollmentsByStatus.cancelled}
                  </Badge>
                </li>
                <li className="flex items-center justify-between gap-2 rounded-xl bg-surface/60 px-3 py-2">
                  <span className="text-muted-foreground">Pend.</span>
                  <Badge variant="info">{enrollmentsByStatus.pending}</Badge>
                </li>
              </ul>
            </div>
          </DataPanel>
        </DashboardSection>
      </div>

      <DashboardSection
        title="Fila operacional"
        description="Lives, gravações e campanhas que pedem ação."
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {opsQueue.map((item) => (
            <MetricCard
              key={item.label}
              label={item.label}
              value={item.value}
              icon={item.icon}
              tone={item.tone}
              href={item.href}
            />
          ))}
        </div>
      </DashboardSection>
    </div>
  );
}
