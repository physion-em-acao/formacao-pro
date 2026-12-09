"use client";

import { WifiOff } from "lucide-react";
import { useOffline } from "next/offline";

import { ICON_STROKE } from "@/lib/icons";

export function OfflineBanner() {
  const isOffline = useOffline();

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[90] bg-bg-primary pt-[env(safe-area-inset-top,0px)]"
    >
      <div className="flex items-center justify-center gap-2 border-b border-warning/30 bg-warning-soft px-4 py-2 text-center text-xs font-medium text-warning-foreground">
        <WifiOff className="size-3.5 shrink-0" strokeWidth={ICON_STROKE} aria-hidden />
        <span>
          Sem conexão. As ações pendentes serão retomadas quando a internet
          voltar.
        </span>
      </div>
    </div>
  );
}
