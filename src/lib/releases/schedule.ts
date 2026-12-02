import type {
  CommunicationType,
  ReleaseCommunicationStatus,
} from "@/types/database";

export interface CommunicationRuleInput {
  communication_type: CommunicationType;
  days_before_live: number | null;
  enabled: boolean;
}

export interface ExistingCommunication {
  communication_type: CommunicationType;
  status: ReleaseCommunicationStatus;
  scheduled_at: string | null;
}

export interface ScheduledCommunicationPlan {
  communication_type: CommunicationType;
  scheduled_at: string | null;
  status: ReleaseCommunicationStatus;
  action: "create" | "update" | "keep" | "skip";
  reason?: string;
}

const SCHEDULED_TYPES: CommunicationType[] = [
  "theme_announcement",
  "syllabus_announcement",
  "live_invitation",
];

const LOCKED_STATUSES: ReleaseCommunicationStatus[] = [
  "sent",
  "draft_created",
  "awaiting_approval",
];

export function computeScheduledAt(
  liveAtIso: string,
  daysBeforeLive: number,
): string {
  const liveAt = new Date(liveAtIso);
  const scheduled = new Date(liveAt.getTime());
  scheduled.setUTCDate(scheduled.getUTCDate() - daysBeforeLive);
  return scheduled.toISOString();
}

/**
 * Recalcula apenas comunicações pendentes.
 * Não altera enviadas/rascunhos já criados.
 * Não cria disparos retroativos automaticamente.
 */
export function planCommunications(options: {
  liveAtIso: string;
  nowIso?: string;
  rules: CommunicationRuleInput[];
  existing: ExistingCommunication[];
  includeRecording?: boolean;
  recordingPublished?: boolean;
}): ScheduledCommunicationPlan[] {
  const now = new Date(options.nowIso ?? new Date().toISOString());
  const plans: ScheduledCommunicationPlan[] = [];

  for (const type of SCHEDULED_TYPES) {
    const rule = options.rules.find(
      (item) => item.communication_type === type && item.enabled,
    );
    const existing = options.existing.find(
      (item) => item.communication_type === type,
    );

    if (!rule || rule.days_before_live == null) {
      plans.push({
        communication_type: type,
        scheduled_at: existing?.scheduled_at ?? null,
        status: existing?.status ?? "planned",
        action: "skip",
        reason: "Regra desabilitada ou ausente.",
      });
      continue;
    }

    if (existing && LOCKED_STATUSES.includes(existing.status)) {
      plans.push({
        communication_type: type,
        scheduled_at: existing.scheduled_at,
        status: existing.status,
        action: "keep",
        reason: "Comunicação já avançou no fluxo e não será alterada.",
      });
      continue;
    }

    if (existing?.status === "canceled") {
      plans.push({
        communication_type: type,
        scheduled_at: existing.scheduled_at,
        status: "canceled",
        action: "keep",
        reason: "Comunicação cancelada.",
      });
      continue;
    }

    const scheduledAt = computeScheduledAt(
      options.liveAtIso,
      rule.days_before_live,
    );
    const scheduledDate = new Date(scheduledAt);
    const status: ReleaseCommunicationStatus =
      scheduledDate < now ? "needs_admin_decision" : "planned";

    plans.push({
      communication_type: type,
      scheduled_at: scheduledAt,
      status,
      action: existing ? "update" : "create",
      reason:
        status === "needs_admin_decision"
          ? "Data já passou; exige decisão do administrador."
          : undefined,
    });
  }

  if (options.includeRecording) {
    const existing = options.existing.find(
      (item) => item.communication_type === "recording_available",
    );
    const rule = options.rules.find(
      (item) =>
        item.communication_type === "recording_available" && item.enabled,
    );

    if (!rule) {
      plans.push({
        communication_type: "recording_available",
        scheduled_at: null,
        status: existing?.status ?? "planned",
        action: "skip",
      });
    } else if (existing && LOCKED_STATUSES.includes(existing.status)) {
      plans.push({
        communication_type: "recording_available",
        scheduled_at: existing.scheduled_at,
        status: existing.status,
        action: "keep",
      });
    } else if (options.recordingPublished) {
      plans.push({
        communication_type: "recording_available",
        scheduled_at: now.toISOString(),
        status: "planned",
        action: existing ? "update" : "create",
      });
    } else {
      plans.push({
        communication_type: "recording_available",
        scheduled_at: null,
        status: "planned",
        action: existing ? "keep" : "create",
        reason: "Aguarda publicação da gravação.",
      });
    }
  }

  return plans;
}

export function referenceMonthFromLiveAt(liveAtIso: string): string {
  const date = new Date(liveAtIso);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}
