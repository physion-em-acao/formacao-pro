import "server-only";

import { unstable_cache } from "next/cache";

import { listEduzzSales } from "@/lib/integrations/eduzz/client";
import { eduzzMoneyToCents } from "@/lib/integrations/eduzz/money";
import { createClient } from "@/lib/supabase/server";

export type SalesTotals = {
  totalCents: number;
  monthCents: number;
  currency: string;
};

/** Início comercial Formação Pro (vendas do produto a partir desta data). */
export const SALES_REPORTING_START = "2026-09-10";

/** Produto Eduzz da Formação Pro. */
export const SALES_PRODUCT_ID = "3104778";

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

function accumulatePaidSales(
  rows: Array<{ amount_cents: number; currency: string | null; paid_at: string | null }>,
): SalesTotals {
  const nowParts = partsInSaoPaulo(new Date());
  let totalCents = 0;
  let monthCents = 0;
  let currency = "BRL";

  for (const row of rows) {
    const amount = row.amount_cents ?? 0;
    if (amount <= 0) continue;
    if (row.currency) currency = row.currency;
    totalCents += amount;

    if (!row.paid_at) continue;
    const paidParts = partsInSaoPaulo(new Date(row.paid_at));
    if (
      paidParts.year === nowParts.year &&
      paidParts.month === nowParts.month
    ) {
      monthCents += amount;
    }
  }

  return { totalCents, monthCents, currency };
}

async function getSalesTotalsFromLedger(): Promise<SalesTotals | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("eduzz_sales")
    .select("amount_cents, currency, paid_at, status")
    .eq("status", "paid")
    .gte("paid_at", `${SALES_REPORTING_START}T00:00:00.000Z`);

  if (error) {
    // Tabela ainda não migrada no projeto remoto.
    if (
      error.message.includes("eduzz_sales") ||
      error.code === "PGRST205" ||
      error.code === "42P01"
    ) {
      return null;
    }
    throw new Error(error.message);
  }

  if (!data || data.length === 0) return null;
  return accumulatePaidSales(data);
}

async function fetchEduzzPaidTotalsUncached(): Promise<SalesTotals> {
  const endDate = new Date().toISOString().slice(0, 10);
  const rows: Array<{
    amount_cents: number;
    currency: string | null;
    paid_at: string | null;
  }> = [];

  let page = 1;
  let pages = 1;

  while (page <= pages) {
    const response = await listEduzzSales({
      startDate: SALES_REPORTING_START,
      endDate,
      page,
      status: "paid",
    });
    pages = response.pages ?? 1;

    for (const sale of response.items ?? []) {
      const productId = sale.product?.id != null ? String(sale.product.id) : null;
      if (productId !== SALES_PRODUCT_ID) continue;
      if ((sale.status || "").toLowerCase() !== "paid") continue;

      const cents = eduzzMoneyToCents(sale.total);
      if (cents == null || cents <= 0) continue;

      rows.push({
        amount_cents: cents,
        currency: sale.total?.currency ?? sale.currency ?? "BRL",
        paid_at: sale.paidAt ?? sale.createdAt ?? null,
      });
    }

    page += 1;
  }

  return accumulatePaidSales(rows);
}

const getSalesTotalsFromEduzzCached = unstable_cache(
  fetchEduzzPaidTotalsUncached,
  ["eduzz-paid-sales-totals", SALES_PRODUCT_ID, SALES_REPORTING_START],
  { revalidate: 600 },
);

/**
 * Totais de receita das vendas **pagas** do produto Formação Pro desde 10/09/2026.
 * Prefere ledger `eduzz_sales`; se a tabela ainda não existir, consulta a API Eduzz (cache 10 min).
 */
export async function getSalesTotals(): Promise<SalesTotals> {
  const fromLedger = await getSalesTotalsFromLedger();
  if (fromLedger) return fromLedger;
  return getSalesTotalsFromEduzzCached();
}
