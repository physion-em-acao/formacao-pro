"use client";

import type { LucideIcon } from "lucide-react";

import { type FieldSpan, fieldSpanClass } from "@/components/admin/form/form-section";
import { Checkbox } from "@/components/ui/checkbox";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

/** Booleano como cartão clicável — título + explicação, estado visível. */
export function ToggleCard({
  icon: Icon,
  title,
  description,
  checked,
  onCheckedChange,
  span = 3,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  span?: FieldSpan;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
        fieldSpanClass(span),
        checked
          ? "border-primary/40 bg-primary-soft/60"
          : "border-border-subtle bg-surface/40 hover:border-border",
      )}
    >
      <Icon
        size={ICON_SIZE.md}
        strokeWidth={ICON_STROKE}
        absoluteStrokeWidth
        className={cn("mt-0.5 shrink-0", checked ? "text-primary" : "text-muted-foreground")}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
          {description}
        </span>
      </span>
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        className="mt-0.5"
      />
    </label>
  );
}

/** Escolha curta entre poucas opções como controle segmentado. */
export function SegmentedChoice<T extends string>({
  value,
  options,
  onChange,
  label,
  id,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
  label: string;
  id?: string;
}) {
  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      className="inline-flex h-10 w-full rounded-2xl border border-border-subtle bg-surface p-1 sm:w-auto"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-xl px-4 text-sm whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:flex-none",
              selected
                ? "bg-card font-medium text-foreground shadow-panel"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
