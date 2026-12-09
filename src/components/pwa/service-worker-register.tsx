"use client";

import { useEffect } from "react";

/**
 * Registra `/sw.js` apenas em produção: em dev o SW interceptaria navegações
 * e atrapalharia o HMR. Para testar, use `next build && next start`.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error: unknown) => {
        console.error("[pwa] Falha ao registrar o service worker", error);
      });
  }, []);

  return null;
}
