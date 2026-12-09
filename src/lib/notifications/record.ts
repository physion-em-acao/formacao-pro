import "server-only";

import type { AppRole } from "@/lib/auth/permissions";
import { createAdminClient } from "@/lib/supabase/admin";

import { listActiveUserIdsByRoles } from "./recipients";
import type { NotificationInput } from "./types";

/** Grava o aviso para cada usuário ativo dos papéis. Nunca lança. */
export async function recordNotificationForRoles(
  roles: AppRole[],
  input: NotificationInput,
): Promise<void> {
  try {
    const supabase = createAdminClient();
    const userIds = await listActiveUserIdsByRoles(supabase, roles);
    if (userIds.length === 0) return;

    const rows = userIds.map((userId) => ({
      user_id: userId,
      kind: input.kind,
      title: input.title,
      body: input.body ?? null,
      url: input.url ?? null,
      dedupe_key: input.dedupeKey ?? null,
    }));

    const { error } = await supabase
      .from("notifications")
      .upsert(rows, { onConflict: "user_id,dedupe_key", ignoreDuplicates: true });

    if (error) throw new Error(error.message);
  } catch (error) {
    console.error("[notifications] gravação falhou", input.dedupeKey, error);
  }
}
