import { notFound } from "next/navigation";

import { AdminRoute } from "@/components/admin/admin-route";
import { ReportBreakdown } from "@/components/reports/report-breakdown";
import { ReportExportButtons } from "@/components/reports/report-export-buttons";
import { ReportHeader } from "@/components/reports/report-header";
import { ReportMonthSelect } from "@/components/reports/report-month-select";
import { ReportSummary } from "@/components/reports/report-summary";
import { ReportTable } from "@/components/reports/report-table";
import { requirePermission } from "@/lib/auth/session";
import { formatGeneratedAt } from "@/lib/reports/format";
import { listReportMonths, parseReportPeriod } from "@/lib/reports/period";
import { getReport, runReport } from "@/lib/reports/registry";

export default function ReportPage({
  params,
  searchParams,
}: PageProps<"/admin/relatorios/[relatorio]">) {
  return (
    <AdminRoute>
      <ReportContent params={params} searchParams={searchParams} />
    </AdminRoute>
  );
}

async function ReportContent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/relatorios/[relatorio]">, "params" | "searchParams">) {
  const { relatorio } = await params;
  const report = getReport(relatorio);
  if (!report) notFound();

  await requirePermission(report.permission);
  const { mes } = await searchParams;
  const period = parseReportPeriod(mes);
  const result = await runReport(report, period);

  return (
    <>
      <ReportHeader
        title={report.title}
        description={report.description}
        scope={report.usesPeriod ? period.label : "Situação atual"}
        generatedAt={formatGeneratedAt(result.generatedAt)}
        actions={
          <ReportExportButtons
            reportId={report.id}
            periodKey={report.usesPeriod ? period.key : null}
          />
        }
        controls={
          report.usesPeriod ? (
            <ReportMonthSelect
              value={period.key}
              options={listReportMonths().map((month) => ({
                value: month.key,
                label: month.label,
              }))}
            />
          ) : undefined
        }
      />

      <ReportSummary summary={result.data.summary} />
      <ReportBreakdown breakdown={result.data.breakdown} />
      <ReportTable columns={report.columns} data={result.data} />
    </>
  );
}
