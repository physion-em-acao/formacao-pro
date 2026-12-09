import "server-only";

import { sendNotification, WebPushError } from "web-push";

import type { AppRole } from "@/lib/auth/permissions";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

import { getVapidConfig, type VapidConfig } from "./config";
import type { PushDeliverySummary, PushPayload } from "./types";

type SubscriptionRow = Pick<
  Database["public"]["Tables"]["push_subscriptions"]["Row"],
  "id" | "endpoint" | "p256dh" | "auth"
>;

type AdminClient = ReturnType<typeof createAdminClient>;

const EMPTY_SUMMARY: PushDeliverySummary = { sent: 0, failed: 0, removed: 0 };
const PUSH_TTL_SECONDS = 60 * 60 * 24;
const EXPIRED_STATUS = new Set([404, 410]);

function isExpired(reason: unknown): boolean {
  return reason instanceof WebPushError && EXPIRED_STATUS.has(reason.statusCode);
}

async function deliver(
  supabase: AdminClient,
  vapid: VapidConfig,
  subscriptions: SubscriptionRow[],
  payload: PushPayload,
): Promise<PushDeliverySummary> {
  if (subscriptions.length === 0) return EMPTY_SUMMARY;

  const body = JSON.stringify(payload);
  const results = await Promise.allSettled(
    subscriptions.map((sub) =>
      sendNotification(
        { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
        body,
        { vapidDetails: vapid, TTL: PUSH_TTL_SECONDS, urgency: "high" },
      ),
    ),
  );

  const delivered: string[] = [];
  const expired: string[] = [];
  let failed = 0;

  results.forEach((result, index) => {
    const sub = subscriptions[index];
    if (result.status === "fulfilled") {
      delivered.push(sub.id);
    } else if (isExpired(result.reason)) {
      expired.push(sub.id);
    } else {
      failed += 1;
      console.error("[push] falha no envio", sub.endpoint, result.reason);
    }
  });

  if (expired.length > 0) {
    await supabase.from("push_subscriptions").delete().in("id", expired);
  }
  if (delivered.length > 0) {
    await supabase
      .from("push_subscriptions")
      .update({ last_used_at: new Date().toISOString() })
      .in("id", delivered);
  }

  return { sent: delivered.length, failed, removed: expired.length };
}

async function sendSafely(
  label: string,
  loadSubscriptions: (supabase: AdminClient) => Promise<SubscriptionRow[]>,
  payload: PushPayload,
): Promise<PushDeliverySummary> {
  const vapid = getVapidConfig();
  if (!vapid) return EMPTY_SUMMARY;

  try {
    const supabase = createAdminClient();
    const subscriptions = await loadSubscriptions(supabase);
    return await deliver(supabase, vapid, subscriptions, payload);
  } catch (error) {
    console.error(`[push] ${label} falhou`, error);
    return EMPTY_SUMMARY;
  }
}

async function selectSubscriptions(
  supabase: AdminClient,
  userIds: string[],
): Promise<SubscriptionRow[]> {
  if (userIds.length === 0) return [];

  const { data, error } = await supabase
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth")
    .in("user_id", userIds);

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Envia para todos os usuários ativos com os papéis informados. Nunca lança. */
export function sendPushToRoles(
  roles: AppRole[],
  payload: PushPayload,
): Promise<PushDeliverySummary> {
  return sendSafely(
    "sendPushToRoles",
    async (supabase) => {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id")
        .in("role", roles)
        .eq("is_active", true);

      if (error) throw new Error(error.message);
      return selectSubscriptions(
        supabase,
        (profiles ?? []).map((profile) => profile.id),
      );
    },
    payload,
  );
}

/** Envia apenas para os aparelhos de um usuário. Nunca lança. */
export function sendPushToUser(
  userId: string,
  payload: PushPayload,
): Promise<PushDeliverySummary> {
  return sendSafely(
    "sendPushToUser",
    (supabase) => selectSubscriptions(supabase, [userId]),
    payload,
  );
}
