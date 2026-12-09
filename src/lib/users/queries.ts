import "server-only";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  ilikePattern,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
import type { AppRole } from "@/lib/auth/permissions";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type StaffUser = Database["public"]["Tables"]["profiles"]["Row"];

export type ListUsersParams = {
  q?: string;
  role?: AppRole;
  isActive?: boolean;
  page?: number;
  pageSize?: number;
};

export async function listUsersPaged(
  params: ListUsersParams = {},
): Promise<PaginatedResult<StaffUser>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select("*", { count: "exact" })
    .order("email");

  if (params.role) {
    query = query.eq("role", params.role);
  }

  if (typeof params.isActive === "boolean") {
    query = query.eq("is_active", params.isActive);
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

export async function getUser(id: string): Promise<StaffUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

/** Data do último login do usuário logado (Supabase Auth). */
export async function getOwnLastSignInAt(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.last_sign_in_at ?? null;
}

export async function countActiveOwners(): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "owner")
    .eq("is_active", true);

  if (error) {
    throw new Error(error.message);
  }

  return count ?? 0;
}
