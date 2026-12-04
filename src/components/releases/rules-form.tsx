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
    <div className="grid w-full gap-3 md:grid-cols-2 xl:grid-cols-3">
      {rules.map((rule) => (
        <form
          key={rule.id}
          className="flex h-full flex-col gap-3 rounded-xl border border-border-subtle bg-bg-secondary/50 p-4"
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
            <p className="flex-1 text-sm text-muted-foreground">
              Disparada pela publicação da gravação, não por antecedência.
            </p>
          ) : (
            <div className="flex flex-1 flex-col gap-1.5">
              <Label htmlFor={`days-${rule.id}`}>Dias antes da live</Label>
              <Input
                id={`days-${rule.id}`}
                name="days_before_live"
                type="number"
                min={0}
                defaultValue={rule.days_before_live ?? 0}
                className="h-11 text-base sm:h-10 sm:text-sm"
              />
            </div>
          )}
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={rule.enabled}
              className="size-5 shrink-0 rounded border border-input accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:size-4"
            />
            Regra ativa
          </label>
          <Button
            type="submit"
            className="mt-auto h-11 w-full sm:ml-auto sm:h-10 sm:w-auto"
            disabled={pending}
          >
            {pending ? "Salvando alterações..." : "Salvar alterações"}
          </Button>
        </form>
      ))}
    </div>
  );
}
