import "server-only";

import { unstable_cache } from "next/cache";

import { listEduzzSales } from "@/lib/integrations/eduzz/client";
import { eduzzMoneyToCents } from "@/lib/integrations/eduzz/money";
import { resolveSaleOriginAttribution } from "@/lib/integrations/eduzz/origin";
import { isTrackedEduzzProduct } from "@/lib/integrations/eduzz/products";
import { createClient } from "@/lib/supabase/server";

import {
  EMPTY_SALES_TOTALS,
  resolvePaidSalesChannel,
  SALES_PRODUCT_IDS,
  SALES_REPORTING_START,
  type SalesOriginPoint,
  type SalesTotals,
} from "./sales-types";

export type { SalesOriginPoint, SalesTotals } from "./sales-types";
export {
  formatSaleBrl,
  SALES_PRODUCT_ID,
  SALES_PRODUCT_IDS,
  SALES_REPORTING_START,
} from "./sales-types";

const EMPTY_TOTALS = EMPTY_SALES_TOTALS;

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

function isMissingRelationError(error: {
  message: string;
  code?: string;
}): boolean {
  return (
    error.message.includes("eduzz_sales") ||
    error.code === "PGRST205" ||
    error.code === "42P01"
  );
}

function isMissingOriginColumnError(error: {
  message: string;
  code?: string;
}): boolean {
  return (
    error.message.includes("origin_label") ||
    error.message.includes("utm_source") ||
    error.message.includes("affiliate_name") ||
    error.code === "42703"
  );
}

type PaidSaleRow = {
  amount_cents: number;
  currency: string | null;
  paid_at: string | null;
  utm_source?: string | null;
  origin_label?: string | null;
};

function accumulatePaidSales(rows: PaidSaleRow[]): SalesTotals {
  const nowParts = partsInSaoPaulo(new Date());
  const totals: SalesTotals = {
    totalCents: 0,
    monthCents: 0,
    currency: "BRL",
    monthInstagram: { count: 0, amountCents: 0 },
    monthMeta: { count: 0, amountCents: 0 },
  };

  for (const row of rows) {
    const amount = row.amount_cents ?? 0;
    if (amount <= 0) continue;
    if (row.currency) totals.currency = row.currency;
    totals.totalCents += amount;

    if (!row.paid_at) continue;
    const paidParts = partsInSaoPaulo(new Date(row.paid_at));
    if (
      paidParts.year !== nowParts.year ||
      paidParts.month !== nowParts.month
    ) {
      continue;
    }

    totals.monthCents += amount;
    const channel = resolvePaidSalesChannel(row.utm_source, row.origin_label);
    if (channel === "instagram") {
      totals.monthInstagram.count += 1;
      totals.monthInstagram.amountCents += amount;
    } else if (channel === "meta") {
      totals.monthMeta.count += 1;
      totals.monthMeta.amountCents += amount;
    }
  }

  return totals;
}

export type SalesCourseFilter = {
  /** Quando definido, restringe ao curso; omitido = todos os produtos acompanhados. */
  courseId?: string;
};

async function resolveCourseProductId(
  courseId: string | undefined,
): Promise<string | null> {
  if (!courseId) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("eduzz_product_id")
    .eq("id", courseId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.eduzz_product_id ? String(data.eduzz_product_id) : null;
}

function matchesProductFilter(
  productId: string | null,
  onlyProductId: string | null | undefined,
): boolean {
  if (!isTrackedEduzzProduct(productId)) return false;
  if (!onlyProductId) return true;
  return productId === onlyProductId;
}

async function getSalesTotalsFromLedger(
  courseId?: string,
): Promise<SalesTotals | null> {
  const supabase = await createClient();
  let query = supabase
    .from("eduzz_sales")
    .select("amount_cents, currency, paid_at, status, utm_source, origin_label")
    .eq("status", "paid")
    .gte("paid_at", `${SALES_REPORTING_START}T00:00:00.000Z`);
  if (courseId) query = query.eq("course_id", courseId);

  const { data, error } = await query;

  if (error) {
    if (isMissingRelationError(error)) return null;

    // Migration de origem ainda não aplicada: totais sem canais.
    if (isMissingOriginColumnError(error)) {
      let fallbackQuery = supabase
        .from("eduzz_sales")
        .select("amount_cents, currency, paid_at, status")
        .eq("status", "paid")
        .gte("paid_at", `${SALES_REPORTING_START}T00:00:00.000Z`);
      if (courseId) fallbackQuery = fallbackQuery.eq("course_id", courseId);

      const fallback = await fallbackQuery;

      if (fallback.error) {
        if (isMissingRelationError(fallback.error)) return null;
        throw new Error(fallback.error.message);
      }

      if (!fallback.data || fallback.data.length === 0) return null;
      return accumulatePaidSales(fallback.data);
    }

    throw new Error(error.message);
  }

  if (!data || data.length === 0) return null;
  return accumulatePaidSales(data);
}

async function fetchEduzzPaidTotalsUncached(
  onlyProductId: string | null,
): Promise<SalesTotals> {
  const endDate = new Date().toISOString().slice(0, 10);
  const rows: PaidSaleRow[] = [];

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
      if (!matchesProductFilter(productId, onlyProductId)) continue;
      if ((sale.status || "").toLowerCase() !== "paid") continue;

      const cents = eduzzMoneyToCents(sale.total);
      if (cents == null || cents <= 0) continue;

      const origin = resolveSaleOriginAttribution({
        utm: sale.utm,
        affiliate: sale.affiliate
          ? {
              id: sale.affiliate.id != null ? String(sale.affiliate.id) : null,
              name: sale.affiliate.name ?? null,
              email: sale.affiliate.email ?? null,
            }
          : null,
        tracker: sale.tracker,
        tracker2: sale.tracker2,
        tracker3: sale.tracker3,
      });

      rows.push({
        amount_cents: cents,
        currency: sale.total?.currency ?? sale.currency ?? "BRL",
        paid_at: sale.paidAt ?? sale.createdAt ?? null,
        utm_source: origin.utmSource,
        origin_label: origin.originLabel,
      });
    }

    page += 1;
  }

  return accumulatePaidSales(rows);
}

const getSalesTotalsFromEduzzCached = unstable_cache(
  async (onlyProductId: string | null) =>
    fetchEduzzPaidTotalsUncached(onlyProductId),
  ["eduzz-paid-sales-totals", SALES_PRODUCT_IDS.join(","), SALES_REPORTING_START],
  { revalidate: 600 },
);

/**
 * Totais de receita das vendas **pagas** desde 10/09/2026.
 * Prefere ledger `eduzz_sales`; se a tabela ainda não existir, consulta a API Eduzz (cache 10 min).
 */
export async function getSalesTotals(
  filter: SalesCourseFilter = {},
): Promise<SalesTotals> {
  try {
    const fromLedger = await getSalesTotalsFromLedger(filter.courseId);
    if (fromLedger) return fromLedger;
  } catch (error) {
    console.error("[sales] totais via ledger falharam", error);
  }

  try {
    const onlyProductId = filter.courseId
      ? await resolveCourseProductId(filter.courseId)
      : null;
    if (filter.courseId && !onlyProductId) return EMPTY_TOTALS;
    return await getSalesTotalsFromEduzzCached(onlyProductId);
  } catch (error) {
    console.error("[sales] totais via Eduzz falharam", error);
    return EMPTY_TOTALS;
  }
}

function accumulateOrigins(
  rows: Array<{ origin: string; amount_cents: number }>,
): SalesOriginPoint[] {
  const buckets = new Map<string, SalesOriginPoint>();

  for (const row of rows) {
    const origin = row.origin || "Direto";
    const current = buckets.get(origin) ?? {
      origin,
      count: 0,
      amountCents: 0,
    };
    current.count += 1;
    current.amountCents += row.amount_cents;
    buckets.set(origin, current);
  }

  return [...buckets.values()].sort((a, b) => {
    if (b.amountCents !== a.amountCents) return b.amountCents - a.amountCents;
    return b.count - a.count;
  });
}

async function getSalesByOriginFromLedger(
  courseId?: string,
): Promise<SalesOriginPoint[] | null> {
  const supabase = await createClient();
  let query = supabase
    .from("eduzz_sales")
    .select("amount_cents, origin_label, utm_source, affiliate_name")
    .eq("status", "paid")
    .gte("paid_at", `${SALES_REPORTING_START}T00:00:00.000Z`);
  if (courseId) query = query.eq("course_id", courseId);

  const { data, error } = await query;

  if (error) {
    if (isMissingRelationError(error)) return null;

    // Migration de origem ainda não aplicada: agrega sem UTM/afiliado.
    if (isMissingOriginColumnError(error)) {
      let fallbackQuery = supabase
        .from("eduzz_sales")
        .select("amount_cents")
        .eq("status", "paid")
        .gte("paid_at", `${SALES_REPORTING_START}T00:00:00.000Z`);
      if (courseId) fallbackQuery = fallbackQuery.eq("course_id", courseId);

      const fallback = await fallbackQuery;

      if (fallback.error) {
        if (isMissingRelationError(fallback.error)) return null;
        throw new Error(fallback.error.message);
      }

      if (!fallback.data || fallback.data.length === 0) return [];

      return accumulateOrigins(
        fallback.data.map((row) => ({
          origin: "Origem pendente de sincronização",
          amount_cents: row.amount_cents ?? 0,
        })),
      );
    }

    throw new Error(error.message);
  }

  if (!data || data.length === 0) return [];

  return accumulateOrigins(
    data.map((row) => ({
      origin: row.origin_label || "Direto",
      amount_cents: row.amount_cents ?? 0,
    })),
  );
}

async function fetchEduzzSalesByOriginUncached(
  onlyProductId: string | null,
): Promise<SalesOriginPoint[]> {
  const endDate = new Date().toISOString().slice(0, 10);
  const rows: Array<{ origin: string; amount_cents: number }> = [];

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
      if (!matchesProductFilter(productId, onlyProductId)) continue;
      if ((sale.status || "").toLowerCase() !== "paid") continue;

      const cents = eduzzMoneyToCents(sale.total);
      if (cents == null || cents <= 0) continue;

      const origin = resolveSaleOriginAttribution({
        utm: sale.utm,
        affiliate: sale.affiliate
          ? {
              id: sale.affiliate.id != null ? String(sale.affiliate.id) : null,
              name: sale.affiliate.name ?? null,
              email: sale.affiliate.email ?? null,
            }
          : null,
        tracker: sale.tracker,
        tracker2: sale.tracker2,
        tracker3: sale.tracker3,
      });

      rows.push({
        origin: origin.originLabel,
        amount_cents: cents,
      });
    }

    page += 1;
  }

  return accumulateOrigins(rows);
}

const getSalesByOriginFromEduzzCached = unstable_cache(
  async (onlyProductId: string | null) =>
    fetchEduzzSalesByOriginUncached(onlyProductId),
  ["eduzz-paid-sales-by-origin", SALES_PRODUCT_IDS.join(","), SALES_REPORTING_START],
  { revalidate: 600 },
);

/** Distribuição de vendas pagas por origem (UTM / afiliado / direto). */
export async function getSalesByOrigin(
  filter: SalesCourseFilter = {},
): Promise<SalesOriginPoint[]> {
  try {
    const fromLedger = await getSalesByOriginFromLedger(filter.courseId);
    if (fromLedger) return fromLedger;
  } catch (error) {
    console.error("[sales] origem via ledger falhou", error);
  }

  try {
    const onlyProductId = filter.courseId
      ? await resolveCourseProductId(filter.courseId)
      : null;
    if (filter.courseId && !onlyProductId) return [];
    return await getSalesByOriginFromEduzzCached(onlyProductId);
  } catch (error) {
    console.error("[sales] origem via Eduzz falhou", error);
    return [];
  }
}
