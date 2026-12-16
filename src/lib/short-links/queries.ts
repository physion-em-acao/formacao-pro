import "server-only";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  ilikePattern,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
import { getAppUrl } from "@/lib/env/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import { SHORT_LINK_PREFIX } from "./schemas";

export type ShortLink = Database["public"]["Tables"]["short_links"]["Row"];

export type ListShortLinksParams = {
  q?: string;
  active?: boolean;
  page?: number;
  pageSize?: number;
};

/** Base pública dos links curtos, ex.: https://formacao-pro.escarlletalves.com/l */
export function getShortLinkBaseUrl(): string {
  return `${getAppUrl()}${SHORT_LINK_PREFIX}`;
}

export async function listShortLinksPaged(
  params: ListShortLinksParams = {},
): Promise<PaginatedResult<ShortLink>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("short_links")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (typeof params.active === "boolean") {
    query = query.eq("is_active", params.active);
  }

  const q = params.q?.trim();
  if (q) {
    const pattern = ilikePattern(q);
    query = query.or(
      `title.ilike.${pattern},slug.ilike.${pattern},destination_url.ilike.${pattern}`,
    );
  }

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);
  return buildPaginatedResult(data ?? [], count ?? 0, page, pageSize);
}

export async function getShortLink(id: string): Promise<ShortLink | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("short_links")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
