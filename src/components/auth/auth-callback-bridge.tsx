"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AUTH_PASSWORD_PATH, safeAuthNext } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/client";

type AuthCallbackBridgeProps = {
  next?: string;
};

/**
 * Fallback do fluxo implícito: após verify no Supabase, os tokens vêm no
 * hash da URL (#access_token=...), que o Route Handler nunca recebe.
 */
export function AuthCallbackBridge({ next }: AuthCallbackBridgeProps) {
  const router = useRouter();
  const destination = safeAuthNext(next ?? AUTH_PASSWORD_PATH);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    const go = () => {
      if (cancelled) return;
      router.replace(destination);
    };

    const timeout = window.setTimeout(() => {
      if (!cancelled) setFailed(true);
    }, 8000);

    async function hasSession() {
      const { data, error } = await supabase.auth.getSession();
      return !error && Boolean(data.session);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled || !session) return;
      if (
        event === "SIGNED_IN" ||
        event === "INITIAL_SESSION" ||
        event === "TOKEN_REFRESHED" ||
        event === "PASSWORD_RECOVERY"
      ) {
        window.clearTimeout(timeout);
        go();
      }
    });

    void hasSession().then((ok) => {
      if (ok) {
        window.clearTimeout(timeout);
        go();
      }
    });

    const retry = window.setTimeout(() => {
      void hasSession().then((ok) => {
        if (ok) {
          window.clearTimeout(timeout);
          go();
        }
      });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.clearTimeout(retry);
      subscription.unsubscribe();
    };
  }, [destination, router]);

  if (failed) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 px-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertTitle>Link inválido ou expirado</AlertTitle>
          <AlertDescription>
            Solicite um novo convite ou use “Esqueci minha senha” para receber
            outro link.
          </AlertDescription>
        </Alert>
        <Button variant="outline" render={<Link href="/login" />}>
          Voltar ao login
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-[40vh] items-center justify-center px-4 text-sm text-muted-foreground">
      Validando acesso…
    </div>
  );
}
