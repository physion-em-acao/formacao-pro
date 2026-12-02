import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Course = Database["public"]["Tables"]["courses"]["Row"];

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
