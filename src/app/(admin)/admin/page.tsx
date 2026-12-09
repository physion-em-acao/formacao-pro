import Link from "next/link";

import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { AttentionSection } from "@/components/dashboard/attention-section";
import { OperationsSection } from "@/components/dashboard/operations-section";
import { SalesSection } from "@/components/dashboard/sales-section";
import { StudentsSection } from "@/components/dashboard/students-section";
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
import { getRecentBuyers } from "@/lib/records/enrollments/recent-buyers";
import {
  getSalesByOrigin,
  getSalesTotals,
} from "@/lib/records/enrollments/sales";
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
    recentBuyers,
  ] = await Promise.all([
    countStudentsByEnrollmentStatus(),
    countEnrollmentsByStatus(),
    canViewSales ? getSalesTotals() : Promise.resolve(null),
    canViewSales ? getSalesByOrigin() : Promise.resolve([]),
    countActiveEnrollmentsByCourse(),
    canViewSales ? getEnrollmentEvolution() : Promise.resolve(null),
    countUpcomingLives(),
    countPendingRecordings(),
    countAwaitingCampaigns(),
    countSentCampaigns(),
    canViewSales ? getRecentBuyers(5) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Olá, ${firstName}`}
        description={
          canViewSales
            ? "O que pede ação hoje, vendas e saúde da base."
            : "O que pede ação hoje e saúde da base."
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

      <AttentionSection
        counts={{
          expiredStudents: studentsByStatus.expired,
          pendingStudents: studentsByStatus.pending,
          pendingRecordings,
          awaitingCampaigns,
        }}
      />

      {salesTotals && enrollmentEvolution ? (
        <SalesSection
          totals={salesTotals}
          byOrigin={salesByOrigin}
          evolution={enrollmentEvolution}
          recentBuyers={recentBuyers}
        />
      ) : null}

      <StudentsSection
        students={studentsByStatus}
        enrollments={enrollmentsByStatus}
        byCourse={byCourse}
      />

      <OperationsSection
        upcomingLives={upcomingLives}
        sentCampaigns={sentCampaigns}
      />
    </div>
  );
}
