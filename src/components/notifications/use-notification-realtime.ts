"use client";

import { useEffect, useId } from "react";

import { createClient } from "@/lib/supabase/client";

/**
 * Chama `onChange` quando uma notificação do usuário é criada ou atualizada
 * (nova venda, leitura em outro aparelho). O RLS limita os eventos às linhas dele.
 */
export function useNotificationRealtime(userId: string, onChange: () => void) {
  const instanceId = useId();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}:${instanceId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => onChange(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, instanceId, onChange]);
}
