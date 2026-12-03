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
