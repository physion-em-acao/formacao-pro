import "server-only";

import { createClient } from "@/lib/supabase/server";

import { fetchAllRows } from "../fetch-all";
import type { ReportPeriod } from "../period";
import type { ReportDefinition, ReportRow } from "../types";

type SaleRow = {
  status: string;
  amount_cents: number;
  paid_at: string | null;
  sale_created_at: string | null;
  due_at: string | null;
  origin_label: string | null;
  student: { full_name: string; email: string } | null;
  course: { name: string } | null;
};

const SALE_STATUS_LABELS: Record<string, string> = {
  paid: "Pago",
  pending: "Pendente",
  scheduled: "Agendado",
  cancelled: "Cancelado/reembolsado",
  expired: "Expirado",
};

const RECEIVABLE = new Set(["pending", "scheduled"]);

/** Vendas do mês: pagas no mês ou, se ainda sem pagamento, criadas no mês. */
async function fetchSalesInPeriod(period: ReportPeriod, paidOnly = false): Promise<SaleRow[]> {
  const supabase = await createClient();
  const { startIso: from, endIso: to } = period;

  const rows = await fetchAllRows((start, end) => {
    let query = supabase
      .from("eduzz_sales")
      .select(
        "status, amount_cents, paid_at, sale_created_at, due_at, origin_label, student:students(full_name, email), course:courses(name)",
      );

    query = paidOnly
      ? query.eq("status", "paid").gte("paid_at", from).lt("paid_at", to)
      : query.or(
          `and(paid_at.gte.${from},paid_at.lt.${to}),and(paid_at.is.null,sale_created_at.gte.${from},sale_created_at.lt.${to})`,
        );

    return query
      .order("paid_at", { ascending: false, nullsFirst: false })
      .order("sale_created_at", { ascending: false })
      .range(start, end);
  });

  return rows as unknown as SaleRow[];
}

function sumCents(rows: SaleRow[], predicate: (row: SaleRow) => boolean): number {
  return rows.filter(predicate).reduce((sum, row) => sum + (row.amount_cents ?? 0), 0);
}

export const financialHistoryReport: ReportDefinition = {
  id: "historico-financeiro",
  title: "Histórico financeiro",
  description: "Todas as vendas do mês na Eduzz, com totais recebidos, a receber e cancelados.",
  category: "financeiro",
  permission: "sales:view",
  usesPeriod: true,
  columns: [
    { key: "data", label: "Data", type: "date", width: 0.9 },
    { key: "aluno", label: "Aluno", type: "text", width: 1.9 },
    { key: "email", label: "E-mail", type: "text", width: 2.1 },
    { key: "curso", label: "Curso", type: "text", width: 1.5 },
    { key: "status", label: "Status", type: "text", width: 1.3 },
    { key: "origem", label: "Origem", type: "text", width: 1.3 },
    { key: "vencimento", label: "Vencimento", type: "date", width: 0.9 },
    { key: "valor", label: "Valor", type: "money", width: 1 },
  ],
  async load(period) {
    const sales = await fetchSalesInPeriod(period);
    const paid = sales.filter((row) => row.status === "paid");
    const received = sumCents(sales, (row) => row.status === "paid");

    return {
      rows: sales.map((row) => ({
        data: row.paid_at ?? row.sale_created_at,
        aluno: row.student?.full_name ?? "—",
        email: row.student?.email ?? null,
        curso: row.course?.name ?? null,
        status: SALE_STATUS_LABELS[row.status] ?? "Outro",
        origem: row.origin_label,
        vencimento: row.due_at,
        valor: row.amount_cents,
      })),
      summary: [
        { label: "Recebido", value: received, type: "money" },
        { label: "A receber", value: sumCents(sales, (row) => RECEIVABLE.has(row.status)), type: "money" },
        { label: "Cancelado/reembolsado", value: sumCents(sales, (row) => row.status === "cancelled"), type: "money" },
        { label: "Vendas pagas", value: paid.length, type: "number" },
        { label: "Ticket médio", value: paid.length ? Math.round(received / paid.length) : 0, type: "money" },
      ],
      totals: { data: "Total recebido", valor: received },
    };
  },
};

export const salesByOriginReport: ReportDefinition = {
  id: "vendas-por-origem",
  title: "Vendas por origem",
  description: "Vendas pagas no mês agrupadas por UTM, afiliado ou acesso direto.",
  category: "financeiro",
  permission: "sales:view",
  usesPeriod: true,
  columns: [
    { key: "origem", label: "Origem", type: "text", width: 2.5 },
    { key: "vendas", label: "Vendas", type: "number" },
    { key: "valor", label: "Valor", type: "money" },
    { key: "participacao", label: "Participação", type: "percent" },
  ],
  async load(period) {
    const sales = await fetchSalesInPeriod(period, true);
    const total = sumCents(sales, () => true);
    const byOrigin = new Map<string, { vendas: number; valor: number }>();

    for (const row of sales) {
      const origin = row.origin_label || "Direto";
      const bucket = byOrigin.get(origin) ?? { vendas: 0, valor: 0 };
      bucket.vendas += 1;
      bucket.valor += row.amount_cents ?? 0;
      byOrigin.set(origin, bucket);
    }

    const rows: ReportRow[] = [...byOrigin.entries()]
      .sort(([, a], [, b]) => b.valor - a.valor)
      .map(([origem, bucket]) => ({
        origem,
        ...bucket,
        participacao: total ? bucket.valor / total : 0,
      }));

    return {
      rows,
      summary: [
        { label: "Valor total", value: total, type: "money" },
        { label: "Vendas pagas", value: sales.length, type: "number" },
        { label: "Origens", value: byOrigin.size, type: "number" },
      ],
      totals: { origem: "Total", vendas: sales.length, valor: total, participacao: total ? 1 : 0 },
    };
  },
};
