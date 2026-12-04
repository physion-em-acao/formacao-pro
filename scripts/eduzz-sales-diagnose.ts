/**
 * Compara vendas Eduzz do produto com matrículas locais.
 * Uso:
 *   npx tsx --env-file=.env.local scripts/eduzz-sales-diagnose.ts [productId] [startDate] [endDate]
 * Ex.:
 *   npx tsx --env-file=.env.local scripts/eduzz-sales-diagnose.ts 3104778 2026-09-10
 */
import { createClient } from "@supabase/supabase-js";

const PRODUCT_ID = process.argv[2] ?? "3104778";
const START = process.argv[3] ?? "2026-09-10";
const END = process.argv[4] ?? new Date().toISOString().slice(0, 10);

const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API_BASE = "https://api.eduzz.com";

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ausente: ${name}`);
  return value;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toCents(value: number | undefined): number | null {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return Math.round(value * 100);
}

function formatBrl(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

async function getAccessToken(): Promise<string> {
  if (process.env.EDUZZ_API_KEY?.trim()) {
    return process.env.EDUZZ_API_KEY.trim();
  }

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: requireEnv("EDUZZ_CLIENT_ID"),
      client_secret: requireEnv("EDUZZ_CLIENT_SECRET"),
    }),
  });

  if (!response.ok) {
    throw new Error(`OAuth Eduzz falhou (${response.status}): ${await response.text()}`);
  }

  const json = (await response.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("OAuth sem access_token");
  return json.access_token;
}

type SaleRow = {
  id: string;
  status: string;
  paidAt: string | null;
  createdAt: string | null;
  cents: number;
  currency: string;
  email: string | null;
};

async function listProductSales(token: string): Promise<SaleRow[]> {
  const sales: SaleRow[] = [];
  let page = 1;
  let pages = 1;

  while (page <= pages) {
    const url = new URL(`${API_BASE}/myeduzz/v1/sales`);
    url.searchParams.set("startDate", START);
    url.searchParams.set("endDate", END);
    url.searchParams.set("page", String(page));

    let response: Response | null = null;
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      response = await fetch(url, {
        headers: {
          accept: "application/json",
          authorization: `bearer ${token}`,
        },
      });
      if (response.status !== 429) break;
      await sleep(attempt * 1500);
    }

    if (!response || !response.ok) {
      throw new Error(
        `Sales ${response?.status}: ${response ? await response.text() : "sem resposta"}`,
      );
    }

    const json = (await response.json()) as {
      pages?: number;
      items?: Array<{
        id: string;
        status?: string;
        paidAt?: string | null;
        createdAt?: string | null;
        currency?: string;
        total?: { currency?: string; value?: number } | null;
        product?: { id?: string | number };
        buyer?: { email?: string };
      }>;
    };

    pages = json.pages ?? 1;
    for (const sale of json.items ?? []) {
      const productId =
        sale.product?.id != null ? String(sale.product.id) : null;
      if (productId !== PRODUCT_ID) continue;
      const cents = toCents(sale.total?.value);
      if (cents == null) continue;
      sales.push({
        id: String(sale.id),
        status: (sale.status || "").toLowerCase(),
        paidAt: sale.paidAt ?? null,
        createdAt: sale.createdAt ?? null,
        cents,
        currency: (sale.total?.currency || sale.currency || "BRL").toUpperCase(),
        email: sale.buyer?.email?.toLowerCase() ?? null,
      });
    }

    page += 1;
    await sleep(350);
  }

  return sales;
}

async function main() {
  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const token = await getAccessToken();
  const eduzzSales = await listProductSales(token);

  const byStatus = new Map<string, { count: number; cents: number }>();
  for (const sale of eduzzSales) {
    const bucket = byStatus.get(sale.status) ?? { count: 0, cents: 0 };
    bucket.count += 1;
    bucket.cents += sale.cents;
    byStatus.set(sale.status, bucket);
  }

  const paidSales = eduzzSales.filter((sale) => sale.status === "paid");
  const eduzzPaidCents = paidSales.reduce((sum, sale) => sum + sale.cents, 0);
  const eduzzAllCents = eduzzSales.reduce((sum, sale) => sum + sale.cents, 0);

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, name, eduzz_product_id")
    .eq("eduzz_product_id", PRODUCT_ID)
    .maybeSingle();

  if (courseError) throw new Error(courseError.message);

  const { data: enrollments, error: enrollmentError } = await supabase
    .from("enrollments")
    .select(
      "id, status, sale_amount_cents, sale_currency, enrolled_at, eduzz_sale_id, eduzz_invoice_id, eduzz_transaction_id, student_id",
    )
    .eq("course_id", course?.id ?? "00000000-0000-0000-0000-000000000000")
    .gte("enrolled_at", `${START}T00:00:00.000Z`);

  if (enrollmentError) throw new Error(enrollmentError.message);

  const localRows = enrollments ?? [];
  const localWithAmount = localRows.filter(
    (row) => (row.sale_amount_cents ?? 0) > 0 && row.status !== "pending",
  );
  const localTotalCents = localWithAmount.reduce(
    (sum, row) => sum + (row.sale_amount_cents ?? 0),
    0,
  );

  const localBySaleId = new Map<string, (typeof localRows)[number]>();
  for (const row of localRows) {
    const saleId =
      row.eduzz_sale_id || row.eduzz_invoice_id || row.eduzz_transaction_id;
    if (saleId) localBySaleId.set(String(saleId), row);
  }

  const missingPaid: SaleRow[] = [];
  const amountMismatch: Array<{
    saleId: string;
    eduzzCents: number;
    localCents: number | null;
    localStatus: string | null;
  }> = [];

  for (const sale of paidSales) {
    const local = localBySaleId.get(sale.id);
    if (!local) {
      missingPaid.push(sale);
      continue;
    }
    if ((local.sale_amount_cents ?? 0) !== sale.cents) {
      amountMismatch.push({
        saleId: sale.id,
        eduzzCents: sale.cents,
        localCents: local.sale_amount_cents,
        localStatus: local.status,
      });
    }
  }

  // Recompras: mesmo e-mail com mais de 1 venda paga no período
  const paidByEmail = new Map<string, number>();
  for (const sale of paidSales) {
    if (!sale.email) continue;
    paidByEmail.set(sale.email, (paidByEmail.get(sale.email) ?? 0) + 1);
  }
  const repeatBuyers = [...paidByEmail.entries()].filter(([, count]) => count > 1);

  console.log(
    JSON.stringify(
      {
        range: { start: START, end: END, productId: PRODUCT_ID },
        course: course ?? null,
        eduzz: {
          salesTotal: eduzzSales.length,
          paidCount: paidSales.length,
          paidTotal: formatBrl(eduzzPaidCents),
          paidCents: eduzzPaidCents,
          allStatusesTotal: formatBrl(eduzzAllCents),
          byStatus: Object.fromEntries(
            [...byStatus.entries()].map(([status, value]) => [
              status,
              { count: value.count, total: formatBrl(value.cents) },
            ]),
          ),
        },
        local: {
          enrollmentsInRange: localRows.length,
          withAmountNonPending: localWithAmount.length,
          dashboardLikeTotal: formatBrl(localTotalCents),
          dashboardLikeCents: localTotalCents,
          nullAmount: localRows.filter((row) => row.sale_amount_cents == null)
            .length,
        },
        gap: {
          paidMinusLocalCents: eduzzPaidCents - localTotalCents,
          paidMinusLocal: formatBrl(eduzzPaidCents - localTotalCents),
          missingPaidCount: missingPaid.length,
          missingPaidSample: missingPaid.slice(0, 15).map((sale) => ({
            id: sale.id,
            email: sale.email,
            amount: formatBrl(sale.cents),
            paidAt: sale.paidAt,
          })),
          amountMismatchCount: amountMismatch.length,
          amountMismatchSample: amountMismatch.slice(0, 10).map((row) => ({
            ...row,
            eduzz: formatBrl(row.eduzzCents),
            local: formatBrl(row.localCents ?? 0),
          })),
          repeatBuyersCount: repeatBuyers.length,
          repeatBuyersSample: repeatBuyers.slice(0, 10).map(([email, count]) => ({
            email,
            paidSales: count,
          })),
        },
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
