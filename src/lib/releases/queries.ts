import "server-only";

import { connection } from "next/server";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  ilikePattern,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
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
export type MonthlyReleaseStatus =
  Database["public"]["Enums"]["monthly_release_status"];
export type ReleaseContentType =
  Database["public"]["Enums"]["release_content_type"];

export type MonthlyReleaseListItem = MonthlyRelease & {
  course: { id: string; name: string } | null;
};

export type ReleaseContentListItem = ReleaseContent & {
  monthly_release: { id: string; title: string; course_id: string } | null;
};

export type ListMonthlyReleasesParams = {
  q?: string;
  courseId?: string;
  status?: MonthlyReleaseStatus;
  year?: number;
  month?: number;
  page?: number;
  pageSize?: number;
};

export type ListReleaseContentsParams = {
  q?: string;
  contentType?: ReleaseContentType;
  page?: number;
  pageSize?: number;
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

export async function listMonthlyReleasesPaged(
  params: ListMonthlyReleasesParams = {},
): Promise<PaginatedResult<MonthlyReleaseListItem>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("monthly_releases")
    .select("*, course:courses(id, name)", { count: "exact" })
    .order("live_at", { ascending: true });

  if (params.courseId) {
    query = query.eq("course_id", params.courseId);
  }

  if (params.status) {
    query = query.eq("status", params.status);
  }

  if (params.year && params.month) {
    const start = `${params.year}-${String(params.month).padStart(2, "0")}-01`;
    const endMonth = params.month === 12 ? 1 : params.month + 1;
    const endYear = params.month === 12 ? params.year + 1 : params.year;
    const end = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;
    query = query.gte("reference_month", start).lt("reference_month", end);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(`title.ilike.${pattern},professor.ilike.${pattern}`);
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(
    (data ?? []) as MonthlyReleaseListItem[],
    count ?? 0,
    page,
    pageSize,
  );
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

export async function listReleaseContentsPaged(
  params: ListReleaseContentsParams = {},
): Promise<PaginatedResult<ReleaseContentListItem>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("release_contents")
    .select("*, monthly_release:monthly_releases(id, title, course_id)", {
      count: "exact",
    })
    .order("sort_order");

  if (params.contentType) {
    query = query.eq("content_type", params.contentType);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(`title.ilike.${pattern},content_url.ilike.${pattern}`);
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(
    (data ?? []) as ReleaseContentListItem[],
    count ?? 0,
    page,
    pageSize,
  );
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

export type ReleaseStatusCounts = Record<MonthlyReleaseStatus, number>;

const RELEASE_STATUSES: MonthlyReleaseStatus[] = [
  "planned",
  "announced",
  "live_scheduled",
  "live_completed",
  "recording_pending",
  "published",
  "canceled",
];

/** Contagem de lançamentos por status (uma consulta `head` por status, em paralelo). */
export async function countReleasesByStatus(): Promise<ReleaseStatusCounts> {
  const supabase = await createClient();
  const results = await Promise.all(
    RELEASE_STATUSES.map((status) =>
      supabase
        .from("monthly_releases")
        .select("id", { count: "exact", head: true })
        .eq("status", status),
    ),
  );

  const counts = {} as ReleaseStatusCounts;
  RELEASE_STATUSES.forEach((status, index) => {
    const { count, error } = results[index];
    if (error) throw new Error(error.message);
    counts[status] = count ?? 0;
  });
  return counts;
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
