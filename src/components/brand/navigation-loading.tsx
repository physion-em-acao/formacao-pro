"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { BrandLoaderOverlay } from "@/components/brand/brand-loader";

function NavigationLoadingInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const hideTimer = useRef<number | null>(null);
  const routeKey = `${pathname}?${searchParams.toString()}`;

  useEffect(() => {
    setVisible(false);
    if (hideTimer.current) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, [routeKey]);

  useEffect(() => {
    function clearHideTimer() {
      if (hideTimer.current) {
        window.clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    }

    function show(maxMs: number) {
      clearHideTimer();
      setVisible(true);
      // Fallback: action sem redirect ou navegação cancelada não trava a UI.
      hideTimer.current = window.setTimeout(() => setVisible(false), maxMs);
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented) return;
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href], [data-slot=button][href]");
      if (!anchor) return;
      if (anchor instanceof HTMLAnchorElement) {
        if (anchor.target && anchor.target !== "_self") return;
        if (anchor.hasAttribute("download")) return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      show(12000);
    }

    function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement | null;
      if (!form) return;
      // Evita overlay em actions que só atualizam UI sem sair da página.
      if (form.dataset.noLoading === "true") return;
      // Actions que retornam erro (ex.: login inválido) não mudam a rota.
      show(1600);
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      clearHideTimer();
    };
  }, []);

  if (!visible) return null;
  return <BrandLoaderOverlay />;
}

/** Overlay global para navegação e submits (filtros, login, etc.). */
export function NavigationLoading() {
  return (
    <Suspense fallback={null}>
      <NavigationLoadingInner />
    </Suspense>
  );
}
