import { AdminRoute } from "@/components/admin/admin-route";
import { PageHeader } from "@/components/admin/page-header";
import { ReportsHub } from "@/components/reports/reports-hub";
import { requirePermission } from "@/lib/auth/session";
import { listReportsFor, REPORT_CATEGORY_LABELS } from "@/lib/reports/registry";
import type { ReportCategory } from "@/lib/reports/types";

export default function ReportsPage() {
  return (
    <AdminRoute>
      <ReportsContent />
    </AdminRoute>
  );
}

async function ReportsContent() {
  const session = await requirePermission("records:view");
  const reports = listReportsFor(session.role);
  const groups = (Object.keys(REPORT_CATEGORY_LABELS) as ReportCategory[])
    .map((category) => ({
      category,
      label: REPORT_CATEGORY_LABELS[category],
      reports: reports
        .filter((report) => report.category === category)
        .map(({ id, title, description, category: reportCategory, permission, usesPeriod }) => ({
          id,
          title,
          description,
          category: reportCategory,
          permission,
          usesPeriod,
        })),
    }))
    .filter((group) => group.reports.length > 0);

  return (
    <>
      <PageHeader
        title="Relatórios"
        description="Consultas de alunos, matrículas e financeiro, com exportação em PDF e Excel."
      />
      <ReportsHub groups={groups} />
    </>
  );
}
