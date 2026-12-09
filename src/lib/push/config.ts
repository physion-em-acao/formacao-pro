import "server-only";

import { getPublicEnv } from "@/lib/env/public";
import { getServerEnv } from "@/lib/env/server";

export interface VapidConfig {
  subject: string;
  publicKey: string;
  privateKey: string;
}

/** Retorna null quando as chaves VAPID não estão configuradas (recurso desativado). */
export function getVapidConfig(): VapidConfig | null {
  try {
    const publicKey = getPublicEnv().NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const { VAPID_PRIVATE_KEY, VAPID_SUBJECT } = getServerEnv();

    if (!publicKey || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return null;
    if (!/^(mailto:|https:\/\/)/.test(VAPID_SUBJECT)) {
      console.error("[push] VAPID_SUBJECT deve começar com mailto: ou https://");
      return null;
    }

    return { subject: VAPID_SUBJECT, publicKey, privateKey: VAPID_PRIVATE_KEY };
  } catch (error) {
    console.error("[push] configuração inválida", error);
    return null;
  }
}

export function isPushConfigured(): boolean {
  return getVapidConfig() !== null;
}
