import { CalendarCheck, CalendarClock, ClipboardCheck, Hourglass } from "lucide-react";

import { StatCard, StatGrid, type StatTone } from "@/components/admin/entity/stat-card";
import { AccessLabel } from "@/components/records/access-label";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";
import type { EnrollmentTimeline } from "@/lib/records/enrollments/timeline";
import type { AccessInfo } from "@/lib/records/students/access";
import { formatDatePtBr } from "@/lib/records/students/format";
import type { EnrollmentStatus } from "@/types/database";

const STATUS_TONE: Record<EnrollmentStatus, StatTone> = {
  active: "success",
  overdue: "warning",
  expired: "neutral",
  cancelled: "danger",
  pending: "info",
  completed: "neutral",
};

function pluralDays(days: number): string {
  return `${days} ${days === 1 ? "dia" : "dias"}`;
}

function RemainingStat({ days, access }: { days: number | null; access: AccessInfo }) {
  if (days === null) {
    return (
      <StatCard icon={Hourglass} tone="success" label="Dias restantes" value="—" hint="acesso contínuo" />
    );
  }
  return days < 0 ? (
    <StatCard icon={Hourglass} tone="danger" label="Vencido há" value={pluralDays(Math.abs(days))} />
  ) : (
    <StatCard icon={Hourglass} tone={access.tone} label="Dias restantes" value={days} />
  );
}

export function EnrollmentStats({
  status,
  enrolledAt,
  expiresAt,
  access,
  timeline,
}: {
  status: EnrollmentStatus;
  enrolledAt: string;
  expiresAt: string | null;
  access: AccessInfo;
  timeline: EnrollmentTimeline;
}) {
  return (
    <StatGrid label="Situação da matrícula">
      <StatCard
        icon={CalendarClock}
        tone={access.tone}
        label="Acesso até"
        value={expiresAt ? formatDatePtBr(expiresAt) : "Sem expiração"}
        hint={<AccessLabel access={access} />}
      />
      <RemainingStat days={timeline.daysRemaining} access={access} />
      <StatCard
        icon={CalendarCheck}
        tone="info"
        label="Matriculado há"
        value={pluralDays(timeline.daysSinceEnrolled)}
        hint={`desde ${formatDatePtBr(enrolledAt)}`}
      />
      <StatCard
        icon={ClipboardCheck}
        tone={STATUS_TONE[status]}
        label="Status"
        value={ENROLLMENT_STATUS_LABELS[status]}
      />
    </StatGrid>
  );
}
