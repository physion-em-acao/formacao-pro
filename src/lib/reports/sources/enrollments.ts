import "server-only";

import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";
import { maskPhone } from "@/lib/records/students/format";
import { createClient } from "@/lib/supabase/server";
import type { EnrollmentStatus } from "@/types/database";

import { fetchAllRows } from "../fetch-all";
import type { ReportColumn, ReportRow } from "../types";

export type EnrollmentReportRow = {
  id: string;
  status: EnrollmentStatus;
  enrolled_at: string;
  expires_at: string | null;
  cancelled_at: string | null;
  updated_at: string;
  eduzz_contract_id: string | null;
  student: { id: string; full_name: string; email: string; phone: string | null } | null;
  course: { name: string } | null;
};

type Range = { from: string; to: string };

export type EnrollmentFilters = {
  statuses?: EnrollmentStatus[];
  recurringOnly?: boolean;
  enrolledIn?: Range;
  cancelledIn?: Range;
  expiresIn?: Range;
  orderBy?: "enrolled_at" | "expires_at" | "cancelled_at";
  ascending?: boolean;
};

const SELECT =
  "id, status, enrolled_at, expires_at, cancelled_at, updated_at, eduzz_contract_id, student:students(id, full_name, email, phone), course:courses(name)";

export async function fetchEnrollmentRows(
  filters: EnrollmentFilters = {},
): Promise<EnrollmentReportRow[]> {
  const supabase = await createClient();

  const rows = await fetchAllRows((from, to) => {
    let query = supabase.from("enrollments").select(SELECT);

    if (filters.statuses?.length) query = query.in("status", filters.statuses);
    if (filters.recurringOnly) query = query.not("eduzz_contract_id", "is", null);
    if (filters.enrolledIn) {
      query = query.gte("enrolled_at", filters.enrolledIn.from).lt("enrolled_at", filters.enrolledIn.to);
    }
    if (filters.cancelledIn) {
      query = query.gte("cancelled_at", filters.cancelledIn.from).lt("cancelled_at", filters.cancelledIn.to);
    }
    if (filters.expiresIn) {
      query = query.gte("expires_at", filters.expiresIn.from).lt("expires_at", filters.expiresIn.to);
    }

    return query
      .order(filters.orderBy ?? "enrolled_at", { ascending: filters.ascending ?? false })
      .order("id")
      .range(from, to);
  });

  return rows as unknown as EnrollmentReportRow[];
}

/** Colunas comuns aos relatórios de alunos/matrículas (sem valores financeiros). */
export const STUDENT_COLUMNS: ReportColumn[] = [
  { key: "aluno", label: "Aluno", type: "text", width: 2 },
  { key: "email", label: "E-mail", type: "text", width: 2.2 },
  { key: "telefone", label: "Telefone", type: "text", width: 1.2 },
  { key: "curso", label: "Curso", type: "text", width: 1.6 },
  { key: "status", label: "Status", type: "text", width: 1 },
  { key: "matricula", label: "Matrícula", type: "date", width: 1 },
];

export const pickStudentColumns = (...keys: string[]): ReportColumn[] =>
  keys.map((key) => STUDENT_COLUMNS.find((column) => column.key === key)!);

export function toStudentRow(row: EnrollmentReportRow): ReportRow {
  return {
    aluno: row.student?.full_name ?? "—",
    email: row.student?.email ?? null,
    telefone: row.student?.phone ? maskPhone(row.student.phone) : null,
    curso: row.course?.name ?? null,
    status: ENROLLMENT_STATUS_LABELS[row.status],
    matricula: row.enrolled_at,
  };
}

export function countDistinctStudents(rows: EnrollmentReportRow[]): number {
  return new Set(rows.map((row) => row.student?.id).filter(Boolean)).size;
}

export function countByStatus(
  rows: EnrollmentReportRow[],
  status: EnrollmentStatus,
): number {
  return rows.filter((row) => row.status === status).length;
}
