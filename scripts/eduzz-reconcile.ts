/**
 * Rotina operacional: vincula produto Eduzz e reconcilia vendas → matrículas.
 * Uso: npx tsx --env-file=.env.local scripts/eduzz-reconcile.ts
 */
import { createClient } from "@supabase/supabase-js";

function toDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

const PRODUCT_ID = process.argv[2] ?? "3104778";
const START =
  process.argv[3] ??
  toDateOnly(new Date(Date.now() - 365 * 24 * 60 * 60 * 1000));
const END = process.argv[4] ?? toDateOnly(new Date());

const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API_BASE = "https://api.eduzz.com";

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ausente: ${name}`);
  return value;
}

function mapSaleStatus(status: string): string | null {
  const normalized = status.toLowerCase();
  if (normalized === "paid") return "active";
  if (normalized === "canceled" || normalized === "cancelled") return "cancelled";
  if (normalized === "refunded") return "cancelled";
  if (normalized === "waiting_refund") return "active";
  if (normalized === "expired") return "expired";
  if (
    normalized === "open" ||
    normalized === "waiting_payment" ||
    normalized === "processing" ||
    normalized === "recovering"
  ) {
    return "pending";
  }
  return null;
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

async function listSales(token: string, page: number) {
  const url = new URL(`${API_BASE}/myeduzz/v1/sales`);
  url.searchParams.set("startDate", START);
  url.searchParams.set("endDate", END);
  url.searchParams.set("page", String(page));

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      authorization: `bearer ${token}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Listagem de vendas falhou (${response.status}): ${body}`);
  }

  return (await response.json()) as {
    pages?: number;
    items?: Array<{
      id: string;
      contractId?: string | null;
      status: string;
      paidAt?: string | null;
      createdAt?: string | null;
      currency?: string;
      total?: { currency?: string; value?: number } | null;
      product?: { id?: string | number };
      buyer?: {
        id?: string | number;
        name?: string;
        email?: string;
        phone?: string;
      };
    }>;
  };
}

async function main() {
  const supabase = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("id, name, eduzz_product_id")
    .order("created_at", { ascending: true });

  if (coursesError) throw new Error(coursesError.message);

  let course =
    courses?.find((item) => item.eduzz_product_id === PRODUCT_ID) ?? null;

  if (!course && courses && courses.length === 1) {
    const only = courses[0];
    const { error } = await supabase
      .from("courses")
      .update({ eduzz_product_id: PRODUCT_ID })
      .eq("id", only.id);
    if (error) throw new Error(error.message);
    course = { ...only, eduzz_product_id: PRODUCT_ID };
    console.log(`Curso vinculado: ${only.name} → produto ${PRODUCT_ID}`);
  } else if (!course && courses && courses.length > 1) {
    const empty = courses.find((item) => !item.eduzz_product_id) ?? courses[0];
    const { error } = await supabase
      .from("courses")
      .update({ eduzz_product_id: PRODUCT_ID })
      .eq("id", empty.id);
    if (error) throw new Error(error.message);
    course = { ...empty, eduzz_product_id: PRODUCT_ID };
    console.log(`Curso vinculado: ${empty.name} → produto ${PRODUCT_ID}`);
  } else if (course) {
    console.log(`Curso já vinculado: ${course.name} (${PRODUCT_ID})`);
  } else {
    throw new Error("Nenhum curso cadastrado no Supabase para vincular.");
  }

  const token = await getAccessToken();
  const report = {
    checked: 0,
    matchedProduct: 0,
    synced: 0,
    skipped: 0,
    divergences: 0,
    errors: [] as string[],
  };

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listSales(token, page);
    totalPages = response.pages ?? 1;
    const items = response.items ?? [];

    for (const sale of items) {
      report.checked += 1;
      const productId = sale.product?.id != null ? String(sale.product.id) : null;
      if (productId !== PRODUCT_ID) {
        report.skipped += 1;
        continue;
      }
      report.matchedProduct += 1;

      const status = mapSaleStatus(sale.status);
      if (!status || !sale.buyer?.email) {
        report.skipped += 1;
        continue;
      }

      const email = String(sale.buyer.email).toLowerCase();
      const buyerId = sale.buyer.id != null ? String(sale.buyer.id) : null;

      let studentId: string | null = null;

      if (buyerId) {
        const { data: byBuyer } = await supabase
          .from("students")
          .select("id")
          .eq("eduzz_buyer_id", buyerId)
          .maybeSingle();
        studentId = byBuyer?.id ?? null;
      }

      if (!studentId) {
        const { data: byEmail } = await supabase
          .from("students")
          .select("id, eduzz_buyer_id")
          .eq("email", email)
          .maybeSingle();

        if (byEmail) {
          studentId = byEmail.id;
          if (buyerId && !byEmail.eduzz_buyer_id) {
            await supabase
              .from("students")
              .update({ eduzz_buyer_id: buyerId, status: "active" })
              .eq("id", byEmail.id);
          }
        } else {
          const { data: created, error } = await supabase
            .from("students")
            .insert({
              email,
              full_name: sale.buyer.name ?? email,
              phone: sale.buyer.phone ?? null,
              eduzz_buyer_id: buyerId,
              status: "active",
            })
            .select("id")
            .single();
          if (error || !created) {
            report.errors.push(error?.message ?? `Falha aluno ${email}`);
            continue;
          }
          studentId = created.id;
        }
      }

      const now = new Date().toISOString();
      const { data: existing } = await supabase
        .from("enrollments")
        .select("id, status")
        .eq("student_id", studentId)
        .eq("course_id", course.id)
        .maybeSingle();

      const enrolledAt = sale.paidAt || sale.createdAt || now;
      const amountCents =
        typeof sale.total?.value === "number"
          ? Math.round(sale.total.value * 100)
          : null;
      const payload = {
        student_id: studentId,
        course_id: course.id,
        status,
        enrolled_at: enrolledAt,
        eduzz_sale_id: sale.id,
        eduzz_transaction_id: sale.id,
        eduzz_invoice_id: sale.id,
        eduzz_contract_id: sale.contractId ? String(sale.contractId) : null,
        sale_amount_cents: amountCents,
        sale_currency: (
          sale.total?.currency ||
          sale.currency ||
          "BRL"
        ).toUpperCase(),
        cancelled_at: status === "cancelled" ? now : null,
        expires_at: status === "expired" ? now : null,
      };

      if (existing) {
        if (existing.status !== status) report.divergences += 1;
        const { error } = await supabase
          .from("enrollments")
          .update(payload)
          .eq("id", existing.id);
        if (error) {
          report.errors.push(error.message);
          continue;
        }
      } else {
        const { error } = await supabase.from("enrollments").insert(payload);
        if (error) {
          report.errors.push(error.message);
          continue;
        }
      }

      report.synced += 1;
    }

    page += 1;
  }

  console.log(
    JSON.stringify(
      {
        productId: PRODUCT_ID,
        courseId: course.id,
        range: { start: START, end: END },
        report,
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
