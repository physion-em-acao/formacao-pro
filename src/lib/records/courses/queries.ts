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

export type Course = Database["public"]["Tables"]["courses"]["Row"];

export type ListCoursesParams = {
  q?: string;
  active?: boolean;
  page?: number;
  pageSize?: number;
};

export async function listCourses(): Promise<Course[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .order("name");

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listCoursesPaged(
  params: ListCoursesParams = {},
): Promise<PaginatedResult<Course>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("courses")
    .select("*", { count: "exact" })
    .order("name");

  if (typeof params.active === "boolean") {
    query = query.eq("is_active", params.active);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(
      `name.ilike.${pattern},slug.ilike.${pattern},eduzz_product_id.ilike.${pattern}`,
    );
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(data ?? [], count ?? 0, page, pageSize);
}

export async function getCourse(id: string): Promise<Course | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function countActiveEnrollmentsByCourse(): Promise<
  Array<{ course_id: string; course_name: string; total: number }>
> {
  const supabase = await createClient();
  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("id, name")
    .order("name");

  if (coursesError) {
    throw new Error(coursesError.message);
  }

  const results: Array<{ course_id: string; course_name: string; total: number }> =
    [];

  for (const course of courses ?? []) {
    const { count, error } = await supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("course_id", course.id)
      .eq("status", "active");

    if (error) {
      throw new Error(error.message);
    }

    results.push({
      course_id: course.id,
      course_name: course.name,
      total: count ?? 0,
    });
  }

  return results;
}
