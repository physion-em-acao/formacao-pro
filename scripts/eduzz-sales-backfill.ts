/**
 * Cria/atualiza o ledger eduzz_sales com todas as vendas do produto.
 * Uso:
 *   npx tsx --env-file=.env.local scripts/eduzz-sales-backfill.ts [productId] [startDate] [endDate]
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

function mapLedgerStatus(status: string): string {
  const normalized = status.toLowerCase().replace(/[_\s]/g, "");
  if (normalized === "paid") return "paid";
  if (
    normalized === "canceled" ||
    normalized === "cancelled" ||
    normalized === "refunded"
  ) {
    return "cancelled";
  }
  if (normalized === "expired") return "expired";
  if (normalized === "scheduled") return "scheduled";
  if (
    normalized === "open" ||
    normalized === "waitingpayment" ||
    normalized === "processing" ||
    normalized === "recovering" ||
    normalized === "waitingrefund"
  ) {
    return "pending";
  }
  return "other";
}

function cleanText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function resolveOrigin(sale: {
  affiliate?: { id?: string | number | null; name?: string | null } | null;
  utm?: {
    source?: string | null;
    medium?: string | null;
    campaign?: string | null;
  } | null;
  tracker?: string | null;
  tracker2?: string | null;
  tracker3?: string | null;
}) {
  const affiliateName = cleanText(sale.affiliate?.name);
  const affiliateId =
    sale.affiliate?.id == null ? null : String(sale.affiliate.id);
  const utmSource = cleanText(sale.utm?.source);
  const utmMedium = cleanText(sale.utm?.medium);
  const utmCampaign = cleanText(sale.utm?.campaign);
  const tracker =
    cleanText(sale.tracker) ??
    cleanText(sale.tracker2) ??
    cleanText(sale.tracker3);

  let originLabel = "Direto";
  if (affiliateName) originLabel = `Afiliado · ${affiliateName}`;
  else if (utmSource && utmMedium) originLabel = `${utmSource} · ${utmMedium}`;
  else if (utmSource) originLabel = utmSource;
  else if (tracker) originLabel = `Tracker · ${tracker}`;

  return {
    utm_source: utmSource,
    utm_medium: utmMedium,
    utm_campaign: utmCampaign,
    affiliate_id: affiliateId,
    affiliate_name: affiliateName,
    origin_label: originLabel,
  };
}

/** Renovações sem UTM herdam a origem da primeira venda atribuída do mesmo aluno/curso. */
async function applyFirstTouchOrigins(
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const { data, error } = await supabase
    .from("eduzz_sales")
    .select(
      "id, enrollment_id, student_id, course_id, paid_at, origin_label, utm_source, utm_medium, utm_campaign, affiliate_id, affiliate_name",
    )
    .eq("status", "paid")
    .order("paid_at", { ascending: true });

  if (error) throw new Error(error.message);

  type OriginSeed = {
    origin_label: string;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    affiliate_id: string | null;
    affiliate_name: string | null;
  };

  const seeds = new Map<string, OriginSeed>();
  let updated = 0;

  for (const row of data ?? []) {
    const subject =
      row.enrollment_id ??
      (row.student_id && row.course_id
        ? `${row.student_id}:${row.course_id}`
        : null);
    if (!subject) continue;

    const isAttributed =
      Boolean(row.utm_source) ||
      Boolean(row.affiliate_name) ||
      (Boolean(row.origin_label) && row.origin_label !== "Direto");

    if (isAttributed && !seeds.has(subject)) {
      seeds.set(subject, {
        origin_label: row.origin_label,
        utm_source: row.utm_source,
        utm_medium: row.utm_medium,
        utm_campaign: row.utm_campaign,
        affiliate_id: row.affiliate_id,
        affiliate_name: row.affiliate_name,
      });
      continue;
    }

    if (isAttributed || !seeds.has(subject)) continue;

    const seed = seeds.get(subject)!;
    const { error: updateError } = await supabase
      .from("eduzz_sales")
      .update({
        origin_label: seed.origin_label,
        utm_source: seed.utm_source,
        utm_medium: seed.utm_medium,
        utm_campaign: seed.utm_campaign,
        affiliate_id: seed.affiliate_id,
        affiliate_name: seed.affiliate_name,
      })
      .eq("id", row.id);

    if (updateError) throw new Error(updateError.message);
    updated += 1;
  }

  return updated;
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

async function main() {
  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id, name")
    .eq("eduzz_product_id", PRODUCT_ID)
    .maybeSingle();

  if (courseError) throw new Error(courseError.message);
  if (!course) throw new Error(`Curso não encontrado para produto ${PRODUCT_ID}`);

  const token = await getAccessToken();
  const report = {
    checked: 0,
    matchedProduct: 0,
    upserted: 0,
    skipped: 0,
    errors: [] as string[],
    paidCents: 0,
  };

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

    if (!response?.ok) {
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
        buyer?: { email?: string; id?: string | number };
        affiliate?: {
          id?: string | number | null;
          name?: string | null;
          email?: string | null;
        } | null;
        utm?: {
          source?: string | null;
          medium?: string | null;
          campaign?: string | null;
        } | null;
        tracker?: string | null;
        tracker2?: string | null;
        tracker3?: string | null;
      }>;
    };

    pages = json.pages ?? 1;

    for (const sale of json.items ?? []) {
      report.checked += 1;
      const productId =
        sale.product?.id != null ? String(sale.product.id) : null;
      if (productId !== PRODUCT_ID) {
        report.skipped += 1;
        continue;
      }
      report.matchedProduct += 1;

      const cents = toCents(sale.total?.value);
      if (cents == null) {
        report.skipped += 1;
        continue;
      }

      const ledgerStatus = mapLedgerStatus(sale.status || "");
      if (ledgerStatus === "paid") report.paidCents += cents;

      const email = sale.buyer?.email?.toLowerCase() ?? null;
      let studentId: string | null = null;
      if (email) {
        const { data: student } = await supabase
          .from("students")
          .select("id")
          .eq("email", email)
          .maybeSingle();
        studentId = student?.id ?? null;
      }

      let enrollmentId: string | null = null;
      if (studentId) {
        const { data: enrollment } = await supabase
          .from("enrollments")
          .select("id")
          .eq("student_id", studentId)
          .eq("course_id", course.id)
          .maybeSingle();
        enrollmentId = enrollment?.id ?? null;
      }

      const origin = resolveOrigin(sale);
      const { error } = await supabase.from("eduzz_sales").upsert(
        {
          eduzz_sale_id: String(sale.id),
          course_id: course.id,
          student_id: studentId,
          enrollment_id: enrollmentId,
          status: ledgerStatus,
          amount_cents: cents,
          currency: (
            sale.total?.currency ||
            sale.currency ||
            "BRL"
          ).toUpperCase(),
          paid_at: sale.paidAt || sale.createdAt || null,
          ...origin,
        },
        { onConflict: "eduzz_sale_id" },
      );

      if (error) {
        report.errors.push(`${sale.id}: ${error.message}`);
        continue;
      }
      report.upserted += 1;
    }

    page += 1;
    await sleep(350);
  }

  const firstTouchUpdated = await applyFirstTouchOrigins(supabase);

  console.log(
    JSON.stringify(
      {
        productId: PRODUCT_ID,
        courseId: course.id,
        range: { start: START, end: END },
        report: {
          ...report,
          firstTouchUpdated,
          paidTotalBrl: (report.paidCents / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          }),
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
