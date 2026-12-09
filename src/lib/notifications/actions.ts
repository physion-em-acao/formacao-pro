"use server";

import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { z } from "@/lib/validation/z";

import { getNotificationFeed } from "./queries";
import type { NotificationFeed } from "./types";

const idSchema = z.uuid();

export async function loadNotificationFeed(): Promise<NotificationFeed> {
  await requireAdmin();
  return getNotificationFeed();
}

export async function markNotificationRead(id: string): Promise<void> {
  const session = await requireAdmin();
  const parsed = idSchema.safeParse(id);
  if (!parsed.success) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", parsed.data)
    .eq("user_id", session.userId)
    .is("read_at", null);

  if (error) console.error("[notifications] marcar lida falhou", error.message);
}

export async function markAllNotificationsRead(): Promise<void> {
  const session = await requireAdmin();
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", session.userId)
    .is("read_at", null);

  if (error) console.error("[notifications] marcar todas falhou", error.message);
}
