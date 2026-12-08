import "server-only";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  ilikePattern,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Student = Database["public"]["Tables"]["students"]["Row"];
export type StudentStatus = Database["public"]["Enums"]["student_status"];
export type EnrollmentStatus = Database["public"]["Enums"]["enrollment_status"];

export type StudentListItem = Student & {
  enrollments: Array<{
    id: string;
    status: EnrollmentStatus;
    course: { id: string; name: string } | null;
  }>;
};

export type ListStudentsParams = {
  q?: string;
  status?: StudentStatus;
  enrollmentStatus?: EnrollmentStatus;
  courseId?: string;
  page?: number;
  pageSize?: number;
};

export async function listStudents(): Promise<Student[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("full_name");

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listStudentsPaged(
  params: ListStudentsParams = {},
): Promise<PaginatedResult<StudentListItem>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let enrollmentStudentIds: string[] | null = null;
  if (params.enrollmentStatus || params.courseId) {
    let enrollmentQuery = supabase.from("enrollments").select("student_id");
    if (params.enrollmentStatus) {
      enrollmentQuery = enrollmentQuery.eq("status", params.enrollmentStatus);
    }
    if (params.courseId) {
      enrollmentQuery = enrollmentQuery.eq("course_id", params.courseId);
    }

    const { data: enrollmentRows, error: enrollmentError } =
      await enrollmentQuery;
    if (enrollmentError) {
      throw new Error(enrollmentError.message);
    }

    enrollmentStudentIds = [
      ...new Set((enrollmentRows ?? []).map((row) => row.student_id)),
    ];
    if (enrollmentStudentIds.length === 0) {
      return buildPaginatedResult([], 0, page, pageSize);
    }
  }

  let query = supabase
    .from("students")
    .select(
      "*, enrollments(id, status, course:courses(id, name))",
      { count: "exact" },
    )
    .order("full_name");

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (enrollmentStudentIds) {
    query = query.in("id", enrollmentStudentIds);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(`full_name.ilike.${pattern},email.ilike.${pattern}`);
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return buildPaginatedResult(
    (data ?? []) as StudentListItem[],
    count ?? 0,
    page,
    pageSize,
  );
}

export async function getStudent(id: string): Promise<Student | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export type StudentEnrollmentSummary = {
  id: string;
  status: EnrollmentStatus;
  enrolled_at: string;
  expires_at: string | null;
  course: { id: string; name: string } | null;
};

export type StudentPaymentHistoryItem = {
  id: string;
  eduzz_sale_id: string;
  status: string;
  amount_cents: number;
  currency: string;
  paid_at: string | null;
  /** createdAt da fatura na Eduzz (fallback: created_at local). */
  sale_created_at: string | null;
  credit_at: string | null;
  due_at: string | null;
  course: { id: string; name: string } | null;
};

export type StudentProfile = {
  student: Student;
  enrollments: StudentEnrollmentSummary[];
  payments: StudentPaymentHistoryItem[];
  paymentsAvailable: boolean;
  /** Datas da última fatura paga (espelho MyEduzz). */
  latestSaleCreatedAt: string | null;
  latestPaidAt: string | null;
  latestCreditedAt: string | null;
  latestDueAt: string | null;
};

function compareIsoDesc(a: string | null, b: string | null): number {
  const aTime = a ? new Date(a).getTime() : 0;
  const bTime = b ? new Date(b).getTime() : 0;
  return bTime - aTime;
}

export async function getStudentProfile(
  id: string,
): Promise<StudentProfile | null> {
  const supabase = await createClient();
  const student = await getStudent(id);
  if (!student) return null;

  const { data: enrollmentRows, error: enrollmentError } = await supabase
    .from("enrollments")
    .select(
      "id, status, enrolled_at, expires_at, course:courses(id, name)",
    )
    .eq("student_id", id)
    .order("enrolled_at", { ascending: false });

  if (enrollmentError) {
    throw new Error(enrollmentError.message);
  }

  const enrollments = (enrollmentRows ?? []) as StudentEnrollmentSummary[];

  const paymentSelectWithDates =
    "id, eduzz_sale_id, status, amount_cents, currency, paid_at, sale_created_at, credit_at, due_at, created_at, course_id";
  const paymentSelectLegacy =
    "id, eduzz_sale_id, status, amount_cents, currency, paid_at, created_at, course_id";

  let paymentRows: Array<{
    id: string;
    eduzz_sale_id: string;
    status: string;
    amount_cents: number;
    currency: string;
    paid_at: string | null;
    sale_created_at?: string | null;
    credit_at?: string | null;
    due_at?: string | null;
    created_at: string;
    course_id: string | null;
  }> | null = null;
  let paymentError: { message: string } | null = null;

  {
    const first = await supabase
      .from("eduzz_sales")
      .select(paymentSelectWithDates)
      .eq("student_id", id)
      .order("paid_at", { ascending: false, nullsFirst: false });

    if (
      first.error &&
      /sale_created_at|credit_at|due_at/i.test(first.error.message)
    ) {
      const fallback = await supabase
        .from("eduzz_sales")
        .select(paymentSelectLegacy)
        .eq("student_id", id)
        .order("paid_at", { ascending: false, nullsFirst: false });
      paymentRows = fallback.data;
      paymentError = fallback.error;
    } else {
      paymentRows = first.data;
      paymentError = first.error;
    }
  }

  // Ledger restrito a owner/admin — demais papéis veem o perfil sem pagamentos.
  const paymentsAvailable = !paymentError;
  let payments: StudentPaymentHistoryItem[] = [];

  if (paymentsAvailable) {
    const courseIds = [
      ...new Set(
        (paymentRows ?? [])
          .map((row) => row.course_id)
          .filter((value): value is string => Boolean(value)),
      ),
    ];

    const courseNameById = new Map<string, string>();
    if (courseIds.length > 0) {
      const { data: courseRows } = await supabase
        .from("courses")
        .select("id, name")
        .in("id", courseIds);
      for (const course of courseRows ?? []) {
        courseNameById.set(course.id, course.name);
      }
    }

    // Sem enrich síncrono na Eduzz — bloqueava a página (~2s por fatura).
    payments = (paymentRows ?? [])
      .map((row) => ({
        id: row.id,
        eduzz_sale_id: row.eduzz_sale_id,
        status: row.status,
        amount_cents: row.amount_cents,
        currency: row.currency,
        paid_at: row.paid_at,
        sale_created_at: row.sale_created_at ?? row.created_at,
        credit_at: row.credit_at ?? null,
        due_at: row.due_at ?? null,
        course: row.course_id
          ? {
              id: row.course_id,
              name: courseNameById.get(row.course_id) ?? "Curso",
            }
          : null,
      }))
      .sort((a, b) => compareIsoDesc(a.paid_at, b.paid_at));
  }

  const latestPaid = payments.find(
    (row) => row.status === "paid" && row.paid_at,
  ) ?? payments.find((row) => row.paid_at) ?? null;

  return {
    student,
    enrollments,
    payments,
    paymentsAvailable,
    latestSaleCreatedAt: latestPaid?.sale_created_at ?? null,
    latestPaidAt: latestPaid?.paid_at ?? null,
    latestCreditedAt: latestPaid?.credit_at ?? null,
    latestDueAt: latestPaid?.due_at ?? null,
  };
}

/** Alunos com ao menos uma matrícula ativa (fonte de verdade operacional). */
export async function countActiveStudents(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("status", "active");

  if (error) {
    throw new Error(error.message);
  }

  return new Set((data ?? []).map((row) => row.student_id)).size;
}
