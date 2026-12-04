"use client";

import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const EMPTY_VALUE = "__empty__";

export type AdminSelectOption = {
  value: string;
  label: string;
};

interface AdminSelectFieldProps {
  id?: string;
  name?: string;
  options: AdminSelectOption[];
  placeholder?: string;
  emptyLabel?: string;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
}

export function AdminSelectField({
  id,
  name,
  options,
  placeholder,
  emptyLabel,
  defaultValue,
  value: controlledValue,
  onValueChange,
  disabled = false,
  className,
  triggerClassName,
}: AdminSelectFieldProps) {
  const isControlled = controlledValue !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState(
    defaultValue ?? "",
  );
  const current = isControlled ? (controlledValue ?? "") : uncontrolledValue;

  const selectValue =
    current === "" ? (emptyLabel ? EMPTY_VALUE : undefined) : current;

  function handleChange(next: string | null) {
    const resolved = !next || next === EMPTY_VALUE ? "" : next;
    if (!isControlled) setUncontrolledValue(resolved);
    onValueChange?.(resolved);
  }

  return (
    <div className={cn("w-full", className)}>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <Select
        value={selectValue ?? null}
        onValueChange={handleChange}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className={cn(
            "h-11 w-full text-base md:h-10 md:text-sm",
            triggerClassName,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start">
          {emptyLabel ? (
            <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
          ) : null}
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
