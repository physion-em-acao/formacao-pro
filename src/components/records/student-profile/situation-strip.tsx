import { CalendarClock, HandCoins, Receipt, UserCheck } from "lucide-react";

import { StatCard, StatGrid } from "@/components/admin/entity/stat-card";
import { AccessLabel } from "@/components/records/access-label";
import { formatDatePtBr, formatMoneyCents } from "@/lib/records/students/format";
import type { StudentSituation } from "@/lib/records/students/situation";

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
    <StatGrid label="Situação do aluno">
      <StatCard
        icon={CalendarClock}
        tone={situation.access.tone}
        label="Acesso até"
        value={accessValue(situation)}
        hint={<AccessLabel access={situation.access} />}
      />
      <StatCard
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
      <StatCard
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
      <StatCard
        icon={UserCheck}
        label="Cliente desde"
        value={formatDatePtBr(situation.customerSince)}
        hint={`${enrollmentCount} ${enrollmentCount === 1 ? "matrícula" : "matrículas"}`}
      />
    </StatGrid>
  );
}
