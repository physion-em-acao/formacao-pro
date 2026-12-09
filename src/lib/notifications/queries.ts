import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

import { EMPTY_FEED, type NotificationFeed } from "./types";

const FEED_LIMIT = 20;

/** Últimos avisos do usuário logado (RLS restringe às próprias linhas). */
export const getNotificationFeed = cache(async (): Promise<NotificationFeed> => {
  const supabase = await createClient();

  const [list, unread] = await Promise.all([
    supabase
      .from("notifications")
      .select("id, kind, title, body, url, read_at, created_at")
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
    items: (list.data ?? []).map((row) => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      body: row.body,
      url: row.url,
      readAt: row.read_at,
      createdAt: row.created_at,
    })),
    unreadCount: unread.count ?? 0,
  };
});
