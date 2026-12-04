"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  markCampaignAwaitingApproval,
  prepareMailchimpDraft,
  syncCampaignStatus,
} from "@/lib/campaigns/actions";

interface CampaignActionsProps {
  campaignId: string;
}

export function CampaignActions({ campaignId }: CampaignActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    startTransition(async () => {
      const result = await action();
      setMessage(
        result.ok
          ? "Status da campanha atualizado."
          : result.error ?? "Não foi possível atualizar. Tente novamente.",
      );
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {message ? (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={pending}
          onClick={() => run(() => prepareMailchimpDraft(campaignId))}
        >
          Preparar rascunho Mailchimp
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => run(() => markCampaignAwaitingApproval(campaignId))}
        >
          Marcar aguardando aprovação
        </Button>
        <Button
          variant="outline"
          disabled={pending}
          onClick={() => run(() => syncCampaignStatus(campaignId))}
        >
          Sincronizar status
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Não há envio automático. Após revisar, envie manualmente no Mailchimp e
        use &quot;Sincronizar status&quot; quando a API estiver configurada.
      </p>
    </div>
  );
}
