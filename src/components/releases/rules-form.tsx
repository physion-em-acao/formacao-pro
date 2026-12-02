"use client";

import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateCommunicationRule } from "@/lib/releases/actions";
import type { CommunicationRule } from "@/lib/releases/queries";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

interface RulesFormProps {
  rules: CommunicationRule[];
}

export function RulesForm({ rules }: RulesFormProps) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid w-full gap-4 md:grid-cols-2 xl:grid-cols-3">
      {rules.map((rule) => (
        <form
          key={rule.id}
          className="flex flex-col rounded-2xl border border-border-subtle bg-card p-5 shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          action={(formData) => {
            startTransition(async () => {
              await updateCommunicationRule({
                id: rule.id,
                enabled: formData.get("enabled") === "on",
                days_before_live:
                  rule.communication_type === "recording_available"
                    ? null
                    : Number(formData.get("days_before_live")),
              });
            });
          }}
        >
          <p className="font-medium text-foreground">
            {COMMUNICATION_TYPE_LABELS[rule.communication_type]}
          </p>
          {rule.communication_type === "recording_available" ? (
            <p className="mt-2 flex-1 text-sm text-muted-foreground">
              Disparada pela publicação da gravação, não por antecedência.
            </p>
          ) : (
            <div className="mt-3 flex flex-1 flex-col gap-1.5">
              <Label htmlFor={`days-${rule.id}`}>Dias antes da live</Label>
              <Input
                id={`days-${rule.id}`}
                name="days_before_live"
                type="number"
                min={0}
                defaultValue={rule.days_before_live ?? 0}
                className="h-11 text-base md:h-8 md:text-sm"
              />
            </div>
          )}
          <label className="mt-4 flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={rule.enabled}
              className="size-5 rounded border-input md:size-4"
            />
            Regra ativa
          </label>
          <Button
            type="submit"
            className="mt-4 h-11 w-full sm:ml-auto sm:h-8 sm:w-auto"
            disabled={pending}
          >
            Salvar
          </Button>
        </form>
      ))}
    </div>
  );
}
