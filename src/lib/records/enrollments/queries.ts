import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type Enrollment = Database["public"]["Tables"]["enrollments"]["Row"];

export type EnrollmentListItem = Enrollment & {
  student: { id: string; full_name: string; email: string } | null;
  course: { id: string; name: string } | null;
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
