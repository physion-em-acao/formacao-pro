import "server-only";

import type { EnrollmentStatus } from "@/types/database";

import {
  countDistinctStudents,
  fetchEnrollmentRows,
  STUDENT_COLUMNS,
  toStudentRow,
  type EnrollmentReportRow,
} from "../sources/enrollments";
import type { ReportColumn, ReportDefinition } from "../types";

type StatusReportConfig = {
  id: string;
  title: string;
  description: string;
  status: EnrollmentStatus;
  extra: ReportColumn & { pick: (row: EnrollmentReportRow) => string | null };
  orderBy?: "enrolled_at" | "expires_at" | "cancelled_at";
};

function statusReport(config: StatusReportConfig): ReportDefinition {
  const { pick, ...extraColumn } = config.extra;

  return {
    id: config.id,
    title: config.title,
    description: config.description,
    category: "alunos",
    permission: "records:view",
    usesPeriod: false,
    columns: [...STUDENT_COLUMNS, extraColumn],
    async load() {
      const rows = await fetchEnrollmentRows({
        statuses: [config.status],
        orderBy: config.orderBy,
      });

      return {
        rows: rows.map((row) => ({ ...toStudentRow(row), [extraColumn.key]: pick(row) })),
        summary: [
          { label: "Matrículas", value: rows.length, type: "number" },
          { label: "Alunos distintos", value: countDistinctStudents(rows), type: "number" },
        ],
      };
    },
  };
}

export const activeStudentsReport = statusReport({
  id: "alunos-ativos",
  title: "Alunos ativos",
  description: "Matrículas com acesso liberado no momento.",
  status: "active",
  extra: { key: "acesso_ate", label: "Acesso até", type: "date", pick: (row) => row.expires_at },
});

export const cancelledStudentsReport = statusReport({
  id: "alunos-cancelados",
  title: "Alunos cancelados",
  description: "Matrículas canceladas ou reembolsadas.",
  status: "cancelled",
  extra: { key: "cancelada_em", label: "Cancelada em", type: "date", pick: (row) => row.cancelled_at },
  orderBy: "cancelled_at",
});

export const overdueStudentsReport = statusReport({
  id: "alunos-em-atraso",
  title: "Alunos em atraso",
  description: "Assinaturas atrasadas, inadimplentes ou suspensas na Eduzz.",
  status: "overdue",
  extra: { key: "atualizado_em", label: "Atualizado em", type: "date", pick: (row) => row.updated_at },
});

export const pendingStudentsReport = statusReport({
  id: "alunos-pendentes",
  title: "Alunos pendentes",
  description: "Matrículas aguardando pagamento ou confirmação.",
  status: "pending",
  extra: { key: "atualizado_em", label: "Atualizado em", type: "date", pick: (row) => row.updated_at },
});
