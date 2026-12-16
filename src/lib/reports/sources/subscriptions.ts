import "server-only";

import { monthsBetween, subscriptionEnd } from "../duration";
import type { PaymentStats } from "../payment-stats";
import { fetchEnrollmentRows, type EnrollmentReportRow } from "./enrollments";
import { fetchPaymentStats } from "./payments";

export type Subscription = {
  row: EnrollmentReportRow;
  payment: PaymentStats;
  /** Saída (cancelamento/expiração); null enquanto a assinatura segue. */
  end: string | null;
  /** Meses de assinatura até a saída ou até agora. */
  months: number;
};

export const isCurrentSubscription = ({ row }: Subscription) =>
  row.status === "active" || row.status === "overdue";

/** Todas as matrículas com contrato recorrente na Eduzz, já com o resumo das faturas. */
export async function fetchSubscriptions(
  options: { withAmounts?: boolean } = {},
): Promise<Subscription[]> {
  const rows = await fetchEnrollmentRows({ recurringOnly: true });
  const stats = await fetchPaymentStats(
    rows.map((row) => row.id),
    options,
  );
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  return rows.map((row) => {
    const payment = stats.get(row.id)!;
    const end = subscriptionEnd(row, payment.missedDueAt, now);
    return {
      row,
      payment,
      end,
      months: monthsBetween(row.enrolled_at, end ?? nowIso),
    };
  });
}
