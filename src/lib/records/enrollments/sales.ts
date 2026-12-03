import "server-only";

import { createClient } from "@/lib/supabase/server";

export type SalesTotals = {
  totalCents: number;
  monthCents: number;
  currency: string;
};

function partsInSaoPaulo(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const bits = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  ) as { year: string; month: string; day: string };

  return {
    year: Number(bits.year),
    month: Number(bits.month),
    day: Number(bits.day),
  };
}

export function formatSaleBrl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

/**
 * Totais de vendas a partir de sale_amount_cents.
 * Exclui pendentes (ainda sem pagamento efetivo).
 */
export async function getSalesTotals(): Promise<SalesTotals> {
  const supabase = await createClient();
  const nowParts = partsInSaoPaulo(new Date());

  const { data, error } = await supabase
    .from("enrollments")
    .select("sale_amount_cents, sale_currency, enrolled_at, status")
    .not("sale_amount_cents", "is", null)
    .neq("status", "pending");

  if (error) {
    throw new Error(error.message);
  }

  let totalCents = 0;
  let monthCents = 0;
  let currency = "BRL";

  for (const row of data ?? []) {
    const amount = row.sale_amount_cents ?? 0;
    if (amount <= 0) continue;
    if (row.sale_currency) currency = row.sale_currency;

    totalCents += amount;

    const enrolledParts = partsInSaoPaulo(new Date(row.enrolled_at));
    if (
      enrolledParts.year === nowParts.year &&
      enrolledParts.month === nowParts.month
    ) {
      monthCents += amount;
    }
  }

  return { totalCents, monthCents, currency };
}
