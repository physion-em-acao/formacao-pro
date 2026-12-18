import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { EnrollmentStatus } from "@/types/database";

export type RecentBuyer = {
  saleId: string;
  studentId: string;
  fullName: string;
  email: string;
  courseName: string | null;
  amountCents: number;
  currency: string;
  paidAt: string;
  originLabel: string | null;
  /** Quantas cobranças pagas o aluno já tem (1 = nova adesão). */
  paidCount: number;
  enrollmentStatus: EnrollmentStatus | null;
};

const SALES_WINDOW = 40;

/** Últimos alunos distintos com venda paga no ledger Eduzz. */
export async function getRecentBuyers(
  limit = 5,
  courseId?: string,
): Promise<RecentBuyer[]> {
  const supabase = await createClient();

  let salesQuery = supabase
    .from("eduzz_sales")
    .select(
      "eduzz_sale_id, student_id, course_id, amount_cents, currency, paid_at, origin_label",
    )
    .eq("status", "paid")
    .not("paid_at", "is", null)
    .not("student_id", "is", null)
    .order("paid_at", { ascending: false })
    .limit(SALES_WINDOW);
  if (courseId) salesQuery = salesQuery.eq("course_id", courseId);

  const { data: sales, error } = await salesQuery;

  if (error) {
    console.error("[dashboard] últimas compras falharam", error.message);
    return [];
  }

  const latestByStudent = new Map<string, NonNullable<typeof sales>[number]>();
  for (const sale of sales ?? []) {
    if (!sale.student_id || latestByStudent.has(sale.student_id)) continue;
    latestByStudent.set(sale.student_id, sale);
    if (latestByStudent.size >= limit) break;
  }

  const picked = [...latestByStudent.values()];
  if (picked.length === 0) return [];

  const studentIds = picked.map((sale) => sale.student_id as string);
  const courseIds = [
    ...new Set(
      picked
        .map((sale) => sale.course_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const [studentsResult, coursesResult, paidResult, enrollmentsResult] =
    await Promise.all([
      supabase
        .from("students")
        .select("id, full_name, email")
        .in("id", studentIds),
      courseIds.length > 0
        ? supabase.from("courses").select("id, name").in("id", courseIds)
        : Promise.resolve({ data: [], error: null }),
      (() => {
        let paidQuery = supabase
          .from("eduzz_sales")
          .select("student_id")
          .eq("status", "paid")
          .in("student_id", studentIds);
        if (courseId) paidQuery = paidQuery.eq("course_id", courseId);
        return paidQuery;
      })(),
      (() => {
        let enrollmentsQuery = supabase
          .from("enrollments")
          .select("student_id, course_id, status")
          .in("student_id", studentIds);
        if (courseId) enrollmentsQuery = enrollmentsQuery.eq("course_id", courseId);
        return enrollmentsQuery;
      })(),
    ]);

  const studentById = new Map(
    (studentsResult.data ?? []).map((row) => [row.id, row]),
  );
  const courseNameById = new Map(
    (coursesResult.data ?? []).map((row) => [row.id, row.name]),
  );

  const paidCountByStudent = new Map<string, number>();
  for (const row of paidResult.data ?? []) {
    if (!row.student_id) continue;
    paidCountByStudent.set(
      row.student_id,
      (paidCountByStudent.get(row.student_id) ?? 0) + 1,
    );
  }

  const enrollmentStatusByKey = new Map<string, EnrollmentStatus>();
  for (const row of enrollmentsResult.data ?? []) {
    enrollmentStatusByKey.set(`${row.student_id}:${row.course_id}`, row.status);
  }

  return picked.flatMap((sale) => {
    const studentId = sale.student_id as string;
    const student = studentById.get(studentId);
    if (!student || !sale.paid_at) return [];

    return [
      {
        saleId: sale.eduzz_sale_id,
        studentId,
        fullName: student.full_name,
        email: student.email,
        courseName: sale.course_id
          ? (courseNameById.get(sale.course_id) ?? null)
          : null,
        amountCents: sale.amount_cents,
        currency: sale.currency,
        paidAt: sale.paid_at,
        originLabel: sale.origin_label,
        paidCount: paidCountByStudent.get(studentId) ?? 1,
        enrollmentStatus: sale.course_id
          ? (enrollmentStatusByKey.get(`${studentId}:${sale.course_id}`) ??
            null)
          : null,
      },
    ];
  });
}
