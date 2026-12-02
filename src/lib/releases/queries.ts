import "server-only";

import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type MonthlyRelease =
  Database["public"]["Tables"]["monthly_releases"]["Row"];
export type ReleaseCommunication =
  Database["public"]["Tables"]["release_communications"]["Row"];
export type ReleaseContent =
  Database["public"]["Tables"]["release_contents"]["Row"];
export type CommunicationRule =
  Database["public"]["Tables"]["release_communication_rules"]["Row"];

export type MonthlyReleaseListItem = MonthlyRelease & {
  course: { id: string; name: string } | null;
};

export async function listMonthlyReleases(filters?: {
  courseId?: string;
  year?: number;
  month?: number;
}): Promise<MonthlyReleaseListItem[]> {
  const supabase = await createClient();
  let query = supabase
    .from("monthly_releases")
    .select("*, course:courses(id, name)")
    .order("live_at", { ascending: true });

  if (filters?.courseId) {
    query = query.eq("course_id", filters.courseId);
  }

  if (filters?.year && filters?.month) {
    const start = `${filters.year}-${String(filters.month).padStart(2, "0")}-01`;
    const endMonth = filters.month === 12 ? 1 : filters.month + 1;
    const endYear = filters.month === 12 ? filters.year + 1 : filters.year;
    const end = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;
    query = query.gte("reference_month", start).lt("reference_month", end);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as MonthlyReleaseListItem[];
}

export async function getMonthlyRelease(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("monthly_releases")
    .select("*, course:courses(id, name)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as MonthlyReleaseListItem | null;
}

export async function listReleaseCommunications(releaseId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("release_communications")
    .select("*")
    .eq("monthly_release_id", releaseId)
    .order("scheduled_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listReleaseContents(releaseId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("release_contents")
    .select("*, monthly_release:monthly_releases(id, title, course_id)")
    .order("sort_order");

  if (releaseId) {
    query = query.eq("monthly_release_id", releaseId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listCommunicationRules() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("release_communication_rules")
    .select("*")
    .is("course_id", null)
    .order("communication_type");

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function countUpcomingLives(): Promise<number> {
  // Evita Date.now()/new Date() no prerender com Cache Components.
  await connection();
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("monthly_releases")
    .select("id", { count: "exact", head: true })
    .gt("live_at", new Date().toISOString())
    .neq("status", "canceled");

  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function countPendingRecordings(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("monthly_releases")
    .select("id", { count: "exact", head: true })
    .in("status", ["live_completed", "recording_pending"]);

  if (error) throw new Error(error.message);
  return count ?? 0;
}
