"use client";

import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ICON_STROKE } from "@/lib/icons";

export function RetryButton() {
  return (
    <Button size="lg" onClick={() => window.location.reload()}>
      <RotateCw strokeWidth={ICON_STROKE} aria-hidden />
      Tentar novamente
    </Button>
  );
}
