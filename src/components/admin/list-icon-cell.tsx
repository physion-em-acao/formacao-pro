import type { LucideIcon } from "lucide-react";

import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";

/** Célula principal das listagens: ícone compacto + título + texto secundário. */
export function ListIconCell({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string | null;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success"
      >
        <Icon size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{title}</p>
        {subtitle ? (
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
