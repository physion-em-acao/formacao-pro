import "server-only";

import { cache } from "react";

import {
  buildPaginatedResult,
  DEFAULT_PAGE_SIZE,
  pageRange,
  type PaginatedResult,
} from "@/lib/admin/list-params";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

import {
  EMPTY_FEED,
  type NotificationFeed,
  type NotificationItem,
  type NotificationKind,
} from "./types";

const FEED_LIMIT = 20;
const COLUMNS = "id, kind, title, body, url, read_at, created_at";

type NotificationRow = Pick<
  Database["public"]["Tables"]["notifications"]["Row"],
  "id" | "kind" | "title" | "body" | "url" | "read_at" | "created_at"
>;

function toItem(row: NotificationRow): NotificationItem {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    body: row.body,
    url: row.url,
    readAt: row.read_at,
    createdAt: row.created_at,
  };
}

/** Últimos avisos do usuário logado (RLS restringe às próprias linhas). */
export const getNotificationFeed = cache(async (): Promise<NotificationFeed> => {
  const supabase = await createClient();

  const [list, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select(COLUMNS)
      .order("created_at", { ascending: false })
      .limit(FEED_LIMIT),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ]);

  if (list.error || unread.error) {
    console.error(
      "[notifications] leitura falhou",
      list.error?.message ?? unread.error?.message,
    );
    return EMPTY_FEED;
  }

  return {
    items: (list.data ?? []).map(toItem),
    unreadCount: unread.count ?? 0,
  };
});

export type NotificationReadFilter = "unread" | "read";

export interface ListNotificationsParams {
  kind?: NotificationKind;
  read?: NotificationReadFilter;
  page?: number;
  pageSize?: number;
}

/** Histórico completo do usuário logado, com filtros e paginação. */
export async function listNotificationsPaged(
  params: ListNotificationsParams = {},
): Promise<PaginatedResult<NotificationItem>> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? DEFAULT_PAGE_SIZE;
  const { from, to } = pageRange(page, pageSize);
  const supabase = await createClient();

  let query = supabase
    .from("notifications")
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false });

  if (params.kind) query = query.eq("kind", params.kind);
  if (params.read === "unread") query = query.is("read_at", null);
  if (params.read === "read") query = query.not("read_at", "is", null);

  const { data, error, count } = await query.range(from, to);
  if (error) throw new Error(error.message);

  return buildPaginatedResult((data ?? []).map(toItem), count ?? 0, page, pageSize);
}
