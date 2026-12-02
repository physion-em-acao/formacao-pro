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

export type ListStudentsParams = {
  q?: string;
  status?: StudentStatus;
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
): Promise<PaginatedResult<Student>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("students")
    .select("*", { count: "exact" })
    .order("full_name");

  if (params.status) {
    query = query.eq("status", params.status);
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

  return buildPaginatedResult(data ?? [], count ?? 0, page, pageSize);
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

export async function countActiveStudents(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("students")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}
