import "server-only";

import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";
import { calendarDaysFromToday } from "@/lib/records/students/access";
import type { EnrollmentStatus } from "@/types/database";

import {
  countByStatus,
  countDistinctStudents,
  fetchEnrollmentRows,
  STUDENT_COLUMNS,
  toStudentRow,
} from "../sources/enrollments";
import type { ReportDefinition, ReportRow } from "../types";

const EXPIRING_WINDOW_DAYS = 30;
const DAY_MS = 86_400_000;

export const newEnrollmentsReport: ReportDefinition = {
  id: "novas-matriculas",
  title: "Novas matrículas",
  description: "Matrículas iniciadas no mês, com o status atual de cada uma.",
  category: "matriculas",
  permission: "records:view",
  usesPeriod: true,
  columns: STUDENT_COLUMNS,
  async load(period) {
    const rows = await fetchEnrollmentRows({
      enrolledIn: { from: period.startIso, to: period.endIso },
    });

    return {
      rows: rows.map(toStudentRow),
      summary: [
        { label: "Novas matrículas", value: rows.length, type: "number" },
        { label: "Alunos distintos", value: countDistinctStudents(rows), type: "number" },
        { label: "Seguem ativas", value: countByStatus(rows, "active"), type: "number" },
      ],
    };
  },
};

export const expiringAccessReport: ReportDefinition = {
  id: "acessos-a-vencer",
  title: "Acessos a vencer",
  description: `Matrículas ativas cujo acesso termina nos próximos ${EXPIRING_WINDOW_DAYS} dias.`,
  category: "matriculas",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    ...STUDENT_COLUMNS,
    { key: "vence_em", label: "Vence em", type: "date", width: 1 },
    { key: "dias", label: "Dias restantes", type: "number", width: 0.9 },
  ],
  async load() {
    const now = Date.now();
    const rows = await fetchEnrollmentRows({
      statuses: ["active"],
      expiresIn: {
        from: new Date(now).toISOString(),
        to: new Date(now + EXPIRING_WINDOW_DAYS * DAY_MS).toISOString(),
      },
      orderBy: "expires_at",
      ascending: true,
    });

    const within7 = rows.filter(
      (row) => row.expires_at && calendarDaysFromToday(row.expires_at, now) <= 7,
    ).length;

    return {
      rows: rows.map((row) => ({
        ...toStudentRow(row),
        vence_em: row.expires_at,
        dias: row.expires_at ? calendarDaysFromToday(row.expires_at, now) : null,
      })),
      summary: [
        { label: `Vencem em ${EXPIRING_WINDOW_DAYS} dias`, value: rows.length, type: "number" },
        { label: "Vencem em 7 dias", value: within7, type: "number" },
      ],
    };
  },
};

const BY_COURSE_STATUSES: EnrollmentStatus[] = [
  "active",
  "overdue",
  "pending",
  "expired",
  "cancelled",
  "completed",
];

function emptyCourseCounts(curso: string): ReportRow {
  return Object.fromEntries([
    ["curso", curso],
    ...BY_COURSE_STATUSES.map((status) => [status, 0]),
    ["total", 0],
  ]);
}

function incrementStatus(target: ReportRow, status: EnrollmentStatus) {
  target[status] = Number(target[status] ?? 0) + 1;
  target.total = Number(target.total) + 1;
}

export const studentsByCourseReport: ReportDefinition = {
  id: "alunos-por-curso",
  title: "Alunos por curso",
  description: "Quantidade de matrículas de cada curso, separadas por situação.",
  category: "matriculas",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    { key: "curso", label: "Curso", type: "text", width: 2.4 },
    ...BY_COURSE_STATUSES.map((status) => ({
      key: status,
      label: ENROLLMENT_STATUS_LABELS[status],
      type: "number" as const,
    })),
    { key: "total", label: "Total", type: "number" },
  ],
  async load() {
    const rows = await fetchEnrollmentRows();
    const byCourse = new Map<string, ReportRow>();
    const totals = emptyCourseCounts("Total");

    for (const row of rows) {
      const name = row.course?.name ?? "Sem curso";
      const bucket = byCourse.get(name) ?? emptyCourseCounts(name);
      incrementStatus(bucket, row.status);
      incrementStatus(totals, row.status);
      byCourse.set(name, bucket);
    }

    return {
      rows: [...byCourse.values()].sort((a, b) => Number(b.total) - Number(a.total)),
      summary: [
        { label: "Matrículas", value: rows.length, type: "number" },
        { label: "Ativas", value: Number(totals.active), type: "number" },
        { label: "Cursos", value: byCourse.size, type: "number" },
      ],
      totals,
    };
  },
};

export const cancellationsReport: ReportDefinition = {
  id: "cancelamentos",
  title: "Cancelamentos e reembolsos",
  description: "Matrículas canceladas ou reembolsadas no mês.",
  category: "matriculas",
  permission: "records:view",
  usesPeriod: true,
  columns: [
    ...STUDENT_COLUMNS,
    { key: "cancelada_em", label: "Cancelada em", type: "date", width: 1 },
  ],
  async load(period) {
    const rows = await fetchEnrollmentRows({
      statuses: ["cancelled"],
      cancelledIn: { from: period.startIso, to: period.endIso },
      orderBy: "cancelled_at",
    });

    return {
      rows: rows.map((row) => ({ ...toStudentRow(row), cancelada_em: row.cancelled_at })),
      summary: [
        { label: "Cancelamentos", value: rows.length, type: "number" },
        { label: "Alunos distintos", value: countDistinctStudents(rows), type: "number" },
      ],
    };
  },
};
