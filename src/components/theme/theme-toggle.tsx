"use client";

import { Monitor, Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/theme/theme-provider";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/utils";

const OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  icon: typeof Sun;
}> = [
  { value: "light", label: "Claro", icon: Sun },
  { value: "system", label: "Sistema", icon: Monitor },
  { value: "dark", label: "Escuro", icon: Moon },
];

type ThemeToggleProps = {
  /** Só ícones, empilhados — sidebar recolhida */
  compact?: boolean;
  className?: string;
};

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Tema da interface"
      className={cn(
        compact
          ? "flex flex-col gap-1"
          : "grid grid-cols-3 gap-1 rounded-2xl border border-border-subtle bg-surface/60 p-1",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon;
        const active = preference === option.value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.label}
            aria-label={option.label}
            aria-pressed={active}
            onClick={() => setPreference(option.value)}
            className={cn(
              "inline-flex items-center justify-center rounded-xl text-xs font-medium transition-colors",
              compact
                ? "size-9 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                : "min-h-9 gap-1.5 px-2",
              active
                ? compact
                  ? "bg-primary/15 text-primary"
                  : "bg-primary/15 text-primary"
                : !compact &&
                    "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            )}
          >
            <Icon
              size={ICON_SIZE.sm}
              strokeWidth={ICON_STROKE}
              absoluteStrokeWidth
              aria-hidden
            />
            {!compact ? <span>{option.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
