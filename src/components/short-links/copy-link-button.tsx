"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";

const FEEDBACK_MS = 1500;

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), FEEDBACK_MS);
    } catch {
      window.prompt("Copie o link:", url);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className="gap-1.5"
      onClick={handleCopy}
      aria-label={`Copiar ${url}`}
    >
      <Icon size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      {copied ? "Copiado" : "Copiar"}
    </Button>
  );
}
