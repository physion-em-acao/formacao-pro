import type { Metadata } from "next";

import { FormacaoProLogo } from "@/components/brand/formacao-pro-logo";
import { RetryButton } from "@/components/pwa/retry-button";

export const metadata: Metadata = {
  title: "Sem conexão",
  robots: { index: false, follow: false },
};

/** Página estática servida pelo service worker quando uma navegação falha. */
export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-bg-primary px-6 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]">
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        <FormacaoProLogo href={null} size="lg" />
        <div className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Você está sem conexão
          </h1>
          <p className="text-sm text-muted-foreground">
            Verifique sua internet e tente novamente. Por segurança, os dados
            do painel não ficam salvos neste aparelho.
          </p>
        </div>
        <RetryButton />
      </div>
    </main>
  );
}
