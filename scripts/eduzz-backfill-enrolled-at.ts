/**
 * Corrige enrolled_at das matrículas com paidAt/createdAt da Eduzz.
 * Uso: npx tsx --env-file=.env.local scripts/eduzz-backfill-enrolled-at.ts
 */
import { createClient } from "@supabase/supabase-js";

const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API_BASE = "https://api.eduzz.com";
const PRODUCT_ID = "3104778";
const START = "2020-01-01";
const END = new Date().toISOString().slice(0, 10);

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ausente: ${name}`);
  return value;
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
    throw new Error(`OAuth Eduzz falhou (${response.status})`);
  }

  const json = (await response.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("OAuth sem access_token");
  return json.access_token;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function listSales(token: string, page: number) {
  const url = new URL(`${API_BASE}/myeduzz/v1/sales`);
  url.searchParams.set("startDate", START);
  url.searchParams.set("endDate", END);
  url.searchParams.set("page", String(page));

  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        authorization: `bearer ${token}`,
      },
    });

    if (response.status === 429) {
      await sleep(attempt * 1500);
      continue;
    }

    if (!response.ok) {
      throw new Error(`Sales ${response.status}: ${await response.text()}`);
    }

    return (await response.json()) as {
      pages?: number;
      items?: Array<{
        id: string;
        paidAt?: string | null;
        createdAt?: string | null;
        product?: { id?: string | number };
      }>;
    };
  }

  throw new Error(`Sales rate-limited na página ${page}`);
}

async function main() {
  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const token = await getAccessToken();
  const saleDates = new Map<string, string>();

  let page = 1;
  let pages = 1;
  while (page <= pages) {
    const response = await listSales(token, page);
    pages = response.pages ?? 1;
    for (const sale of response.items ?? []) {
      const productId =
        sale.product?.id != null ? String(sale.product.id) : null;
      if (productId !== PRODUCT_ID) continue;
      const when = sale.paidAt || sale.createdAt;
      if (!when) continue;
      saleDates.set(String(sale.id), when);
    }
    page += 1;
    await sleep(400);
  }

  const { data: enrollments, error } = await supabase
    .from("enrollments")
    .select("id, eduzz_sale_id, eduzz_transaction_id, eduzz_invoice_id, enrolled_at");

  if (error) throw new Error(error.message);

  const report = { matched: 0, updated: 0, missingSaleDate: 0, unchanged: 0 };

  for (const enrollment of enrollments ?? []) {
    const saleId =
      enrollment.eduzz_sale_id ||
      enrollment.eduzz_transaction_id ||
      enrollment.eduzz_invoice_id;
    if (!saleId || !saleDates.has(saleId)) {
      report.missingSaleDate += 1;
      continue;
    }

    report.matched += 1;
    const enrolledAt = saleDates.get(saleId)!;
    if (enrollment.enrolled_at === enrolledAt) {
      report.unchanged += 1;
      continue;
    }

    const { error: updateError } = await supabase
      .from("enrollments")
      .update({ enrolled_at: enrolledAt })
      .eq("id", enrollment.id);

    if (updateError) throw new Error(updateError.message);
    report.updated += 1;
  }

  const { data: byMonth } = await supabase
    .from("enrollments")
    .select("enrolled_at");

  const months = new Map<string, number>();
  for (const row of byMonth ?? []) {
    const key = new Date(row.enrolled_at).toISOString().slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + 1);
  }

  console.log(
    JSON.stringify(
      {
        saleDates: saleDates.size,
        report,
        monthsAfter: Object.fromEntries([...months.entries()].sort()),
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
