"use client";

import { BellRing, CalendarClock, Megaphone, Radio, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState, useTransition } from "react";

import { ToggleCard } from "@/components/admin/form/form-controls";
import { Field, FormSection } from "@/components/admin/form/form-section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateCommunicationRule } from "@/lib/releases/actions";
import type { CommunicationRule } from "@/lib/releases/queries";
import { COMMUNICATION_TYPE_LABELS } from "@/lib/releases/schemas";

const TYPE_ICONS: Record<CommunicationRule["communication_type"], LucideIcon> = {
  theme_announcement: Megaphone,
  syllabus_announcement: CalendarClock,
  live_invitation: Radio,
  recording_available: Video,
};

interface RulesFormProps {
  rules: CommunicationRule[];
}

export function RulesForm({ rules }: RulesFormProps) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="grid w-full gap-3 md:grid-cols-2 xl:grid-cols-3">
      {rules.map((rule) => (
        <RuleCard
          key={rule.id}
          rule={rule}
          pending={pending}
          onSave={(input) => {
            startTransition(async () => {
              await updateCommunicationRule({ id: rule.id, ...input });
            });
          }}
        />
      ))}
    </div>
  );
}

function RuleCard({
  rule,
  pending,
  onSave,
}: {
  rule: CommunicationRule;
  pending: boolean;
  onSave: (input: { enabled: boolean; days_before_live: number | null }) => void;
}) {
  const [enabled, setEnabled] = useState(rule.enabled);
  const isRecording = rule.communication_type === "recording_available";
  const daysId = `days-${rule.id}`;

  return (
    <form
      className="h-full [&>section]:h-full"
      action={(formData) =>
        onSave({
          enabled,
          days_before_live: isRecording ? null : Number(formData.get("days_before_live")),
        })
      }
    >
      <FormSection
        icon={TYPE_ICONS[rule.communication_type]}
        title={COMMUNICATION_TYPE_LABELS[rule.communication_type]}
        description={
          isRecording
            ? "Disparada pela publicação da gravação, não por antecedência."
            : "Enviada com antecedência em relação à live."
        }
      >
        {isRecording ? null : (
          <Field id={daysId} label="Dias antes da live">
            <Input
              id={daysId}
              name="days_before_live"
              type="number"
              min={0}
              defaultValue={rule.days_before_live ?? 0}
              className="h-11 text-base sm:h-10 sm:text-sm"
            />
          </Field>
        )}
        <ToggleCard
          icon={BellRing}
          title="Regra ativa"
          description="Indica se esta comunicação está habilitada."
          checked={enabled}
          onCheckedChange={setEnabled}
          span={6}
        />
        <div className="col-span-6 flex justify-end">
          <Button type="submit" className="h-11 w-full sm:h-10 sm:w-auto" disabled={pending}>
            {pending ? "Salvando alterações..." : "Salvar alterações"}
          </Button>
        </div>
      </FormSection>
    </form>
  );
}
