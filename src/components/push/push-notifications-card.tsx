"use client";

import { BellOff, BellRing, Send } from "lucide-react";
import { useEffect, useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { sendTestPush, subscribePush, unsubscribePush } from "@/lib/push/actions";

import {
  getCurrentSubscription,
  notifyPermissionChange,
  subscribeDevice,
  usePushPermission,
  usePushSupported,
} from "./push-browser";

interface PushNotificationsCardProps {
  /** null quando o servidor não tem as chaves VAPID. */
  publicKey: string | null;
}

type Feedback = { variant: "success" | "destructive"; text: string } | null;

export function PushNotificationsCard({ publicKey }: PushNotificationsCardProps) {
  const supported = usePushSupported();
  const permission = usePushPermission();
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    if (!supported || !publicKey) return;
    let active = true;

    getCurrentSubscription()
      .then((subscription) => {
        if (!active) return;
        setEndpoint(subscription?.endpoint ?? null);
        // Mantém o servidor sincronizado caso a inscrição tenha sido removida lá.
        if (subscription && Notification.permission === "granted") {
          void subscribePush(subscription.toJSON());
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });

    return () => {
      active = false;
    };
  }, [supported, publicKey]);

  async function run(task: () => Promise<Feedback>) {
    setBusy(true);
    setFeedback(null);
    try {
      setFeedback(await task());
    } catch (error) {
      console.error("[push] ação falhou", error);
      setFeedback({ variant: "destructive", text: "Não foi possível concluir. Tente novamente." });
    } finally {
      setBusy(false);
    }
  }

  const activate = () =>
    run(async () => {
      const result = await Notification.requestPermission();
      notifyPermissionChange();
      if (result !== "granted" || !publicKey) return null;

      const subscription = await subscribeDevice(publicKey);
      const saved = await subscribePush(subscription.toJSON());
      if (!saved.ok) {
        await subscription.unsubscribe();
        return { variant: "destructive", text: saved.error };
      }
      setEndpoint(subscription.endpoint);
      return { variant: "success", text: "Notificações ativadas neste aparelho." };
    });

  const deactivate = () =>
    run(async () => {
      const subscription = await getCurrentSubscription();
      const target = subscription?.endpoint ?? endpoint;
      await subscription?.unsubscribe();
      if (target) await unsubscribePush(target);
      setEndpoint(null);
      return { variant: "success", text: "Notificações desativadas neste aparelho." };
    });

  const test = () =>
    run(async () => {
      const result = await sendTestPush();
      return result.ok
        ? { variant: "success", text: "Teste enviado. A notificação deve chegar em instantes." }
        : { variant: "destructive", text: result.error };
    });

  if (!publicKey) {
    return (
      <Notice title="Notificações ainda não configuradas no servidor">
        Defina as chaves VAPID nas variáveis de ambiente e faça um novo deploy.
      </Notice>
    );
  }

  if (supported === null || permission === null) return null;

  if (!supported) {
    return (
      <Notice title="Este navegador não suporta notificações push">
        No iPhone/iPad (iOS 16.4 ou superior), abra o painel no Safari, toque em
        Compartilhar → &quot;Adicionar à Tela de Início&quot; e ative as notificações pelo
        app instalado.
      </Notice>
    );
  }

  if (permission === "denied") {
    return (
      <Notice title="Notificações bloqueadas neste aparelho">
        Libere as notificações para este site nas configurações do navegador (ícone de
        cadeado ao lado do endereço → Notificações → Permitir) e recarregue a página.
      </Notice>
    );
  }

  const active = Boolean(endpoint) && permission === "granted";

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {active
          ? "Você receberá avisos de novas vendas e renovações."
          : "Receba um aviso no celular a cada nova venda ou renovação paga na Eduzz."}
      </p>

      <div className="flex flex-wrap gap-2">
        {active ? (
          <>
            <Button variant="secondary" onClick={test} disabled={busy}>
              <Send />
              Enviar teste
            </Button>
            <Button variant="destructive" onClick={deactivate} disabled={busy}>
              <BellOff />
              Desativar
            </Button>
          </>
        ) : (
          <Button onClick={activate} disabled={busy || !loaded}>
            <BellRing />
            Ativar notificações neste aparelho
          </Button>
        )}
      </div>

      {feedback ? (
        <Alert variant={feedback.variant}>
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Alert variant="warning">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}
