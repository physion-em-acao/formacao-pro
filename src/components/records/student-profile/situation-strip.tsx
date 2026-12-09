import type { LucideIcon } from "lucide-react";
import { CalendarClock, HandCoins, Receipt, UserCheck } from "lucide-react";

import { AccessLabel } from "@/components/records/access-label";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type { AccessTone } from "@/lib/records/students/access";
import { formatDatePtBr, formatMoneyCents } from "@/lib/records/students/format";
import type { StudentSituation } from "@/lib/records/students/situation";
import { cn } from "@/lib/utils";

type StatTone = AccessTone | "default";

const TONE_ICON: Record<StatTone, string> = {
  default: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success-foreground",
  warning: "bg-warning-soft text-warning-foreground",
  danger: "bg-destructive-soft text-destructive",
  neutral: "bg-muted/60 text-muted-foreground",
};

function Stat({
  icon: Icon,
  tone = "default",
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  tone?: StatTone;
  label: string;
  value: string;
  hint: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-border-subtle bg-card p-4 shadow-panel">
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-xl",
          TONE_ICON[tone],
        )}
      >
        <Icon size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      </span>
      <div className="min-w-0">
        <p className="text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1 truncate text-lg leading-tight font-semibold tabular-nums tracking-tight text-foreground">
          {value}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

function accessValue(situation: StudentSituation): string {
  if (situation.access.expiresAt) return formatDatePtBr(situation.access.expiresAt);
  return situation.access.hasActive ? "Sem expiração" : "—";
}

/** Resposta rápida para "este aluno está em dia?" — acesso e dinheiro lado a lado. */
export function SituationStrip({
  situation,
  paymentsAvailable,
  enrollmentCount,
}: {
  situation: StudentSituation;
  paymentsAvailable: boolean;
  enrollmentCount: number;
}) {
  const { lastPayment } = situation;
  const restricted = "Sem permissão financeira";

  return (
    <section
      aria-label="Situação do aluno"
      className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <Stat
        icon={CalendarClock}
        tone={situation.access.tone}
        label="Acesso até"
        value={accessValue(situation)}
        hint={<AccessLabel access={situation.access} />}
      />
      <Stat
        icon={Receipt}
        label="Último pagamento"
        value={paymentsAvailable ? formatDatePtBr(lastPayment?.paid_at) : "—"}
        hint={
          !paymentsAvailable
            ? restricted
            : lastPayment
              ? formatMoneyCents(lastPayment.amount_cents, lastPayment.currency)
              : "Nenhum pagamento"
        }
      />
      <Stat
        icon={HandCoins}
        label="Total pago"
        value={
          paymentsAvailable
            ? formatMoneyCents(situation.totalPaidCents, situation.currency)
            : "—"
        }
        hint={
          paymentsAvailable
            ? `${situation.paidCount} ${situation.paidCount === 1 ? "fatura paga" : "faturas pagas"}`
            : restricted
        }
      />
      <Stat
        icon={UserCheck}
        label="Cliente desde"
        value={formatDatePtBr(situation.customerSince)}
        hint={`${enrollmentCount} ${enrollmentCount === 1 ? "matrícula" : "matrículas"}`}
      />
    </section>
  );
}
