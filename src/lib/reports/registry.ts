import "server-only";

import { can, type AppRole } from "@/lib/auth/permissions";

import {
  cancellationsReport,
  expiringAccessReport,
  newEnrollmentsReport,
  studentsByCourseReport,
} from "./definitions/enrollments";
import {
  delinquencyReport,
  lifetimeValueReport,
  upcomingDuesReport,
} from "./definitions/billing";
import { financialHistoryReport, salesByOriginReport } from "./definitions/finance";
import { churnReport, cohortsReport, renewalReport } from "./definitions/recurrence";
import { permanenceReport, recurringStudentsReport } from "./definitions/retention";
import {
  activeStudentsReport,
  cancelledStudentsReport,
  overdueStudentsReport,
  pendingStudentsReport,
} from "./definitions/students";
import type { ReportPeriod } from "./period";
import type { ReportCategory, ReportDefinition, ReportResult } from "./types";

/** Ordem de exibição no menu de relatórios. */
const REPORTS: readonly ReportDefinition[] = [
  recurringStudentsReport,
  renewalReport,
  churnReport,
  cohortsReport,
  upcomingDuesReport,
  delinquencyReport,
  permanenceReport,
  activeStudentsReport,
  overdueStudentsReport,
  pendingStudentsReport,
  cancelledStudentsReport,
  newEnrollmentsReport,
  expiringAccessReport,
  cancellationsReport,
  studentsByCourseReport,
  financialHistoryReport,
  salesByOriginReport,
  lifetimeValueReport,
];

export const REPORT_CATEGORY_LABELS: Record<ReportCategory, string> = {
  recorrencia: "Recorrência",
  alunos: "Alunos",
  matriculas: "Matrículas",
  financeiro: "Financeiro",
};

export function getReport(id: string): ReportDefinition | null {
  return REPORTS.find((report) => report.id === id) ?? null;
}

export function listReportsFor(role: AppRole): ReportDefinition[] {
  return REPORTS.filter((report) => can(role, report.permission));
}

export async function runReport(
  report: ReportDefinition,
  period: ReportPeriod,
): Promise<ReportResult> {
  const { load, ...definition } = report;
  const data = await load(period);
  // Com uma linha só, o total apenas repete a linha.
  if (data.rows.length <= 1) delete data.totals;
  return { definition, period, generatedAt: new Date(), data };
}
