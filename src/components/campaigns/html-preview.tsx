"use client";

import { useCallback, useRef } from "react";

import { cn } from "@/lib/utils";

const BASE_STYLE =
  "<style>html,body{margin:0;font-family:system-ui,sans-serif;color:#111;background:#fff;}body{padding:16px;}img{max-width:100%;height:auto;}</style>";

/**
 * Prévia isolada de HTML de e-mail. O sandbox sem `allow-scripts` bloqueia
 * scripts, formulários e navegação; `allow-same-origin` existe apenas para
 * medir a altura do conteúdo.
 */
export function HtmlPreview({
  html,
  title = "Prévia do e-mail",
  className,
}: {
  html: string;
  title?: string;
  className?: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);

  const fitHeight = useCallback(() => {
    const frame = ref.current;
    const doc = frame?.contentDocument;
    if (frame && doc?.body) {
      const border = frame.offsetHeight - frame.clientHeight;
      frame.style.height = `${doc.documentElement.scrollHeight + border}px`;
    }
  }, []);

  return (
    <iframe
      ref={ref}
      title={title}
      sandbox="allow-same-origin"
      referrerPolicy="no-referrer"
      srcDoc={`${BASE_STYLE}${html}`}
      onLoad={fitHeight}
      className={cn(
        "block min-h-40 w-full rounded-xl border border-border-subtle bg-white",
        className,
      )}
    />
  );
}
