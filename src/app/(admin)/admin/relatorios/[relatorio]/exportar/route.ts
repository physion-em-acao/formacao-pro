import type { NextRequest } from "next/server";

import { requirePermission } from "@/lib/auth/session";
import { renderReportPdf } from "@/lib/reports/export/pdf";
import { renderReportXlsx } from "@/lib/reports/export/xlsx";
import { reportFileName } from "@/lib/reports/format";
import { parseReportPeriod } from "@/lib/reports/period";
import { getReport, runReport } from "@/lib/reports/registry";

const FORMATS = {
  pdf: { render: renderReportPdf, contentType: "application/pdf" },
  xlsx: {
    render: renderReportXlsx,
    contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  },
} as const;

export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/admin/relatorios/[relatorio]/exportar">,
) {
  const { relatorio } = await ctx.params;
  const report = getReport(relatorio);
  if (!report) return new Response("Relatório não encontrado.", { status: 404 });

  await requirePermission(report.permission);

  const { searchParams } = request.nextUrl;
  const format = searchParams.get("formato") === "xlsx" ? "xlsx" : "pdf";
  const period = parseReportPeriod(searchParams.get("mes"));
  const result = await runReport(report, period);
  const body = await FORMATS[format].render(result);
  const fileName = reportFileName(report.id, report.usesPeriod ? period.key : null, format);

  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": FORMATS[format].contentType,
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
