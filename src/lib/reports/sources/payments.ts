import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

import { fetchAllRows } from "../fetch-all";
import {
  EMPTY_PAYMENT_STATS,
  summarizePayments,
  type PaymentRow,
  type PaymentStats,
} from "../payment-stats";

const IDS_PER_QUERY = 200;

type Options = {
  /** Inclui `amount_cents`; só para relatórios com permissão `sales:view`. */
  withAmounts?: boolean;
};

/**
 * Resumo das faturas por matrícula. `eduzz_sales` é restrita a owner/admin pela
 * RLS; aqui o service role lê status e datas (valores só com `withAmounts`),
 * para os relatórios de alunos abertos ao operador.
 */
export async function fetchPaymentStats(
  enrollmentIds: string[],
  { withAmounts = false }: Options = {},
): Promise<Map<string, PaymentStats>> {
  const supabase = createAdminClient();
  const columns = `enrollment_id, status, paid_at, due_at${withAmounts ? ", amount_cents" : ""}`;
  const byEnrollment = new Map<string, PaymentRow[]>();

  for (let i = 0; i < enrollmentIds.length; i += IDS_PER_QUERY) {
    const chunk = enrollmentIds.slice(i, i + IDS_PER_QUERY);
    const page = await fetchAllRows((from, to) =>
      supabase
        .from("eduzz_sales")
        .select(columns)
        .in("enrollment_id", chunk)
        .order("id")
        .range(from, to),
    );
    for (const row of page as unknown as Array<PaymentRow & { enrollment_id: string | null }>) {
      if (!row.enrollment_id) continue;
      const list = byEnrollment.get(row.enrollment_id) ?? [];
      list.push(row);
      byEnrollment.set(row.enrollment_id, list);
    }
  }

  const now = Date.now();
  return new Map(
    enrollmentIds.map((id) => {
      const list = byEnrollment.get(id);
      return [id, list ? summarizePayments(list, now) : EMPTY_PAYMENT_STATS];
    }),
  );
}
