"use server";

import { headers } from "next/headers";

import type { AdminSession } from "@/lib/auth/session";
import { requireAdmin } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/records/shared";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "@/lib/validation/z";

import { isPushConfigured } from "./config";
import { canReceiveSalePush } from "./roles";
import { sendPushToUser } from "./send";

const subscriptionSchema = z.object({
  endpoint: z.url().max(2048),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(1).max(512),
    auth: z.string().min(1).max(512),
  }),
});

const endpointSchema = z.url().max(2048);

type Guard = { ok: true; session: AdminSession } | { ok: false; error: string };

async function guard(): Promise<Guard> {
  const session = await requireAdmin();

  if (!canReceiveSalePush(session.role)) {
    return { ok: false, error: "Apenas proprietários e administradores podem receber avisos." };
  }
  if (!isPushConfigured()) {
    return { ok: false, error: "Notificações ainda não configuradas no servidor." };
  }
  return { ok: true, session };
}

export async function subscribePush(subscriptionJson: unknown): Promise<ActionResult> {
  const check = await guard();
  if (!check.ok) return check;

  const parsed = subscriptionSchema.safeParse(subscriptionJson);
  if (!parsed.success) {
    return { ok: false, error: "Inscrição de notificação inválida." };
  }

  const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  const { endpoint, keys } = parsed.data;

  const { error } = await createAdminClient()
    .from("push_subscriptions")
    .upsert(
      {
        user_id: check.session.userId,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        user_agent: userAgent,
      },
      { onConflict: "endpoint" },
    );

  if (error) {
    console.error("[push] subscribe falhou", error.message);
    return { ok: false, error: "Não foi possível salvar a inscrição." };
  }
  return { ok: true };
}

export async function unsubscribePush(endpoint: string): Promise<ActionResult> {
  const session = await requireAdmin();
  const parsed = endpointSchema.safeParse(endpoint);
  if (!parsed.success) return { ok: false, error: "Endpoint inválido." };

  const { error } = await createAdminClient()
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", parsed.data)
    .eq("user_id", session.userId);

  if (error) {
    console.error("[push] unsubscribe falhou", error.message);
    return { ok: false, error: "Não foi possível remover a inscrição." };
  }
  return { ok: true };
}

export async function sendTestPush(): Promise<ActionResult> {
  const check = await guard();
  if (!check.ok) return check;

  const summary = await sendPushToUser(check.session.userId, {
    title: "Notificação de teste",
    body: "Tudo certo! Você receberá avisos de novas vendas e renovações.",
    url: "/admin/configuracoes",
    tag: "push-test",
  });

  if (summary.sent === 0) {
    return {
      ok: false,
      error: "Nenhum aparelho recebeu o teste. Desative e ative novamente as notificações.",
    };
  }
  return { ok: true };
}
