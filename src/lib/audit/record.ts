import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, Json } from "@/types/database";

export interface AuditEntry {
  /** Null/omitido para ações de sistema (ex.: webhooks). */
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Json;
}

/**
 * Falha de auditoria não interrompe a operação principal, mas é registrada
 * no log do servidor para investigação.
 */
export async function recordAudit(
  supabase: SupabaseClient<Database>,
  entry: AuditEntry,
): Promise<void> {
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: entry.actorId || null,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId ?? null,
    metadata: entry.metadata ?? {},
  });

  if (error) {
    console.error("[audit] falha ao registrar", entry.action, error.message);
  }
}
