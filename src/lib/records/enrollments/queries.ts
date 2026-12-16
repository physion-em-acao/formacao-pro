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

export type Enrollment = Database["public"]["Tables"]["enrollments"]["Row"];
export type EnrollmentStatus = Database["public"]["Enums"]["enrollment_status"];

export type EnrollmentListItem = Enrollment & {
  student: { id: string; full_name: string; email: string } | null;
  course: { id: string; name: string } | null;
};

export type ListEnrollmentsParams = {
  q?: string;
  status?: EnrollmentStatus;
  courseId?: string;
  page?: number;
  pageSize?: number;
};

export async function listEnrollments(): Promise<EnrollmentListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("enrollments")
    .select(
      "*, student:students(id, full_name, email), course:courses(id, name)",
    )
    .order("enrolled_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as EnrollmentListItem[];
}

export async function listEnrollmentsPaged(
  params: ListEnrollmentsParams = {},
): Promise<PaginatedResult<EnrollmentListItem>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let studentIds: string[] | null = null;
  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("id")
      .or(`full_name.ilike.${pattern},email.ilike.${pattern}`);

    if (studentsError) {
      throw new Error(studentsError.message);
    }

    studentIds = (students ?? []).map((student) => student.id);
    if (studentIds.length === 0) {
      return buildPaginatedResult([], 0, page, pageSize);
    }
  }

  let query = supabase
    .from("enrollments")
    .select(
      "*, student:students(id, full_name, email), course:courses(id, name)",
      { count: "exact" },
    )
    .order("enrolled_at", { ascending: false });

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.courseId) {
    query = query.eq("course_id", params.courseId);
  }

  if (studentIds) {
    query = query.in("student_id", studentIds);
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return buildPaginatedResult(
    (data ?? []) as EnrollmentListItem[],
    count ?? 0,
    page,
    pageSize,
  );
}

export async function getEnrollment(
  id: string,
): Promise<EnrollmentListItem | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("enrollments")
    .select(
      "*, student:students(id, full_name, email), course:courses(id, name)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as EnrollmentListItem | null;
}

export async function countActiveEnrollments(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}

export type EnrollmentStatusCounts = Record<EnrollmentStatus, number>;

const EMPTY_STATUS_COUNTS: EnrollmentStatusCounts = {
  pending: 0,
  active: 0,
  cancelled: 0,
  completed: 0,
  expired: 0,
  overdue: 0,
};

/** Contagem de matrículas por status (opcionalmente de um curso). */
export async function countEnrollmentsByStatus(
  courseId?: string,
): Promise<EnrollmentStatusCounts> {
  const supabase = await createClient();
  let query = supabase.from("enrollments").select("status");
  if (courseId) query = query.eq("course_id", courseId);
  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const counts: EnrollmentStatusCounts = { ...EMPTY_STATUS_COUNTS };
  for (const row of data ?? []) {
    counts[row.status] += 1;
  }
  return counts;
}

/**
 * Contagem de alunos distintos por status de matrícula.
 * Um aluno com várias matrículas entra em cada status que tiver.
 */
export async function countStudentsByEnrollmentStatus(): Promise<EnrollmentStatusCounts> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("enrollments")
    .select("student_id, status");

  if (error) {
    throw new Error(error.message);
  }

  const byStatus: Record<EnrollmentStatus, Set<string>> = {
    pending: new Set(),
    active: new Set(),
    cancelled: new Set(),
    completed: new Set(),
    expired: new Set(),
    overdue: new Set(),
  };

  for (const row of data ?? []) {
    byStatus[row.status].add(row.student_id);
  }

  return {
    pending: byStatus.pending.size,
    active: byStatus.active.size,
    cancelled: byStatus.cancelled.size,
    completed: byStatus.completed.size,
    expired: byStatus.expired.size,
    overdue: byStatus.overdue.size,
  };
}
