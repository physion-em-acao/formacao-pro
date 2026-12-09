"use client";

import { Download, Share, X } from "lucide-react";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { ICON_STROKE } from "@/lib/icons";

import {
  dismissStore,
  installPromptStore,
  iosStore,
  standaloneStore,
} from "./install-prompt-store";

function useStore<T>(store: {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
}) {
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
}

/** Convite de instalação do PWA (somente mobile, fora do modo standalone). */
export function InstallPrompt() {
  const deferredPrompt = useStore(installPromptStore);
  const isStandalone = useStore(standaloneStore);
  const isDismissed = useStore(dismissStore);
  const isIos = useStore(iosStore);

  if (isStandalone || isDismissed) return null;
  if (!deferredPrompt && !isIos) return null;

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    installPromptStore.consume();
    if (outcome === "dismissed") dismissStore.dismiss();
  }

  return (
    <aside
      aria-label="Instalar o app Formação PRO"
      className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] z-30 flex items-start gap-3 rounded-2xl border border-border-subtle bg-card p-3.5 shadow-panel md:hidden"
    >
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm font-medium text-foreground">
          Instale o Formação PRO
        </p>
        {deferredPrompt ? (
          <>
            <p className="text-xs text-muted-foreground">
              Acesse o painel direto da tela inicial, em tela cheia.
            </p>
            <Button size="sm" onClick={handleInstall}>
              <Download strokeWidth={ICON_STROKE} aria-hidden />
              Instalar app
            </Button>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            Toque em Compartilhar{" "}
            <Share
              className="inline size-3.5 align-[-2px] text-primary"
              strokeWidth={ICON_STROKE}
              aria-label="(ícone Compartilhar)"
            />{" "}
            e depois em Adicionar à Tela de Início.
          </p>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Dispensar convite de instalação"
        onClick={dismissStore.dismiss}
      >
        <X strokeWidth={ICON_STROKE} aria-hidden />
      </Button>
    </aside>
  );
}
