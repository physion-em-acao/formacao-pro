import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

import { getEduzzAccessToken, getEduzzSale } from "./client";

export type SaleDates = {
  paid_at: string | null;
  sale_created_at: string | null;
  credit_at: string | null;
  due_at: string | null;
};

export type SyncSaleDatesReport = {
  checked: number;
  updated: number;
  skipped: number;
  errors: string[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function needsDates(row: {
  sale_created_at: string | null;
  credit_at: string | null;
  due_at: string | null;
}): boolean {
  return !row.sale_created_at || !row.credit_at || !row.due_at;
}

/**
 * Busca createdAt/creditDate/dueDate/paidAt no detalhe da venda Eduzz
 * e persiste no ledger.
 */
export async function fetchAndPersistSaleDates(
  supabase: SupabaseClient<Database>,
  eduzzSaleId: string,
  accessToken?: string,
): Promise<SaleDates> {
  const token = accessToken ?? (await getEduzzAccessToken());
  const sale = await getEduzzSale(eduzzSaleId, token);

  const dates: SaleDates = {
    paid_at: sale.paidAt ?? null,
    sale_created_at: sale.createdAt ?? null,
    credit_at: sale.creditDate ?? null,
    due_at: sale.dueDate ?? null,
  };

  const { error } = await supabase
    .from("eduzz_sales")
    .update({
      paid_at: dates.paid_at ?? undefined,
      sale_created_at: dates.sale_created_at,
      credit_at: dates.credit_at,
      due_at: dates.due_at,
    })
    .eq("eduzz_sale_id", eduzzSaleId);

  if (error) {
    throw new Error(error.message);
  }

  return dates;
}

export async function enrichSaleDatesBatch(
  supabase: SupabaseClient<Database>,
  saleIds: string[],
): Promise<Map<string, SaleDates>> {
  const result = new Map<string, SaleDates>();
  const unique = [...new Set(saleIds.filter(Boolean))];
  const accessToken = await getEduzzAccessToken();

  for (const saleId of unique) {
    try {
      const dates = await fetchAndPersistSaleDates(
        supabase,
        saleId,
        accessToken,
      );
      result.set(saleId, dates);
      await sleep(2100);
    } catch {
      // Mantém o que já existe no ledger se a Eduzz falhar.
    }
  }

  return result;
}

/**
 * Job em background: completa datas Eduzz nas vendas do ledger
 * que ainda não têm criação/crédito/vencimento.
 */
export async function syncEduzzSaleDates(
  supabase: SupabaseClient<Database>,
  params: { dryRun?: boolean; limit?: number } = {},
): Promise<SyncSaleDatesReport> {
  const limit = Math.min(Math.max(params.limit ?? 40, 1), 120);
  const report: SyncSaleDatesReport = {
    checked: 0,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  const { data: rows, error } = await supabase
    .from("eduzz_sales")
    .select("eduzz_sale_id, sale_created_at, credit_at, due_at, paid_at")
    .or("sale_created_at.is.null,credit_at.is.null,due_at.is.null")
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    // Colunas da migration 0013 ainda não aplicadas.
    if (/sale_created_at|credit_at|due_at/i.test(error.message)) {
      throw new Error(
        `Colunas de data da fatura ausentes. Aplique supabase/migrations/0013_eduzz_sale_dates.sql. (${error.message})`,
      );
    }
    throw new Error(error.message);
  }

  const pending = (rows ?? []).filter(needsDates);
  report.checked = pending.length;

  if (pending.length === 0) {
    return report;
  }

  if (params.dryRun) {
    report.skipped = pending.length;
    return report;
  }

  const accessToken = await getEduzzAccessToken();

  for (const row of pending) {
    try {
      await fetchAndPersistSaleDates(
        supabase,
        row.eduzz_sale_id,
        accessToken,
      );
      report.updated += 1;
      await sleep(2100);
    } catch (err) {
      report.errors.push(
        err instanceof Error
          ? `${row.eduzz_sale_id}: ${err.message}`
          : `Falha na venda ${row.eduzz_sale_id}`,
      );
    }
  }

  return report;
}
