/**
 * Reconcilia matrículas com assinaturas Eduzz e sincroniza status dos alunos.
 * Uso: npx tsx --env-file=.env.local scripts/eduzz-reconcile-subscriptions.ts [--dry-run]
 */
import { createClient } from "@supabase/supabase-js";

const TOKEN_URL = "https://accounts-api.eduzz.com/oauth/token";
const API_BASE = "https://api.eduzz.com";
const PRODUCT_ID = process.argv.find((arg) => /^\d+$/.test(arg)) ?? "3104778";
const DRY_RUN = process.argv.includes("--dry-run");

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável ausente: ${name}`);
  return value;
}

function mapSubscriptionStatus(status: string): string | null {
  const normalized = status.toLowerCase();
  if (
    normalized === "uptodate" ||
    normalized === "up_to_date" ||
    normalized === "active" ||
    normalized === "trial" ||
    normalized === "free"
  ) {
    return "active";
  }
  if (
    normalized === "late" ||
    normalized === "overdue" ||
    normalized === "defaulter" ||
    normalized === "suspended"
  ) {
    return "expired";
  }
  if (normalized === "canceled" || normalized === "cancelled") {
    return "cancelled";
  }
  if (normalized === "finished") {
    return "completed";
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

type SubItem = {
  id: string;
  status: string;
  firstInvoiceId?: string | null;
  products?: Array<{ id?: string }>;
  client?: { email?: string; name?: string };
};

async function listSubscriptions(token: string, page: number) {
  const url = new URL(`${API_BASE}/myeduzz/v1/subscriptions`);
  url.searchParams.set("startDate", "2020-01-01T00:00:00.000Z");
  url.searchParams.set("endDate", `${new Date().toISOString().slice(0, 10)}T23:59:59.999Z`);
  url.searchParams.set("filterBy", "update");
  url.searchParams.set("page", String(page));

  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      authorization: `bearer ${token}`,
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Listagem de assinaturas falhou (${response.status}): ${body}`);
  }

  return (await response.json()) as {
    pages?: number;
    totalItems?: number;
    items?: SubItem[];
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
    .eq("eduzz_product_id", PRODUCT_ID);

  if (coursesError) throw new Error(coursesError.message);
  const course = courses?.[0];
  if (!course) {
    throw new Error(`Nenhum curso com eduzz_product_id=${PRODUCT_ID}`);
  }

  const token = await getAccessToken();
  const report = {
    checked: 0,
    productMatched: 0,
    matched: 0,
    updated: 0,
    unchanged: 0,
    unmatched: 0,
    byEduzzStatus: {} as Record<string, number>,
    byTargetStatus: {} as Record<string, number>,
    samples: [] as Array<{
      email: string | null;
      from: string;
      to: string;
      subscriptionId: string;
    }>,
    errors: [] as string[],
    studentsActivated: 0,
    studentsInactivated: 0,
  };

  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listSubscriptions(token, page);
    totalPages = response.pages ?? 1;

    for (const sub of response.items ?? []) {
      report.checked += 1;
      report.byEduzzStatus[sub.status] =
        (report.byEduzzStatus[sub.status] ?? 0) + 1;

      const productIds = (sub.products ?? [])
        .map((product) => (product.id != null ? String(product.id) : null))
        .filter((id): id is string => Boolean(id));
      if (!productIds.includes(PRODUCT_ID)) continue;
      report.productMatched += 1;

      const targetStatus = mapSubscriptionStatus(sub.status);
      if (!targetStatus) continue;

      report.byTargetStatus[targetStatus] =
        (report.byTargetStatus[targetStatus] ?? 0) + 1;

      let enrollment:
        | {
            id: string;
            status: string;
            student_id: string;
          }
        | null = null;

      const { data: byContract } = await supabase
        .from("enrollments")
        .select("id, status, student_id")
        .eq("eduzz_contract_id", String(sub.id))
        .eq("course_id", course.id)
        .maybeSingle();
      enrollment = byContract;

      const invoiceId = sub.firstInvoiceId ? String(sub.firstInvoiceId) : null;
      if (!enrollment && invoiceId) {
        const { data: bySale } = await supabase
          .from("enrollments")
          .select("id, status, student_id")
          .eq("course_id", course.id)
          .or(
            `eduzz_sale_id.eq.${invoiceId},eduzz_transaction_id.eq.${invoiceId},eduzz_invoice_id.eq.${invoiceId}`,
          )
          .limit(1)
          .maybeSingle();
        enrollment = bySale;
      }

      if (!enrollment && sub.client?.email) {
        const email = String(sub.client.email).toLowerCase();
        const { data: student } = await supabase
          .from("students")
          .select("id")
          .eq("email", email)
          .maybeSingle();
        if (student) {
          const { data: byStudent } = await supabase
            .from("enrollments")
            .select("id, status, student_id")
            .eq("student_id", student.id)
            .eq("course_id", course.id)
            .order("enrolled_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          enrollment = byStudent;
        }
      }

      if (!enrollment) {
        report.unmatched += 1;
        continue;
      }

      report.matched += 1;

      if (enrollment.status === targetStatus) {
        if (!DRY_RUN) {
          await supabase
            .from("enrollments")
            .update({
              eduzz_contract_id: String(sub.id),
              ...(invoiceId ? { eduzz_invoice_id: invoiceId } : {}),
            })
            .eq("id", enrollment.id);
        }
        report.unchanged += 1;
        continue;
      }

      if (report.samples.length < 40) {
        report.samples.push({
          email: sub.client?.email?.toLowerCase() ?? null,
          from: enrollment.status,
          to: targetStatus,
          subscriptionId: String(sub.id),
        });
      }

      if (DRY_RUN) {
        report.updated += 1;
        continue;
      }

      const now = new Date().toISOString();
      const { error } = await supabase
        .from("enrollments")
        .update({
          status: targetStatus,
          eduzz_contract_id: String(sub.id),
          ...(invoiceId ? { eduzz_invoice_id: invoiceId } : {}),
          cancelled_at: targetStatus === "cancelled" ? now : null,
          expires_at: targetStatus === "expired" ? now : null,
        })
        .eq("id", enrollment.id);

      if (error) {
        report.errors.push(error.message);
        continue;
      }

      report.updated += 1;
    }

    page += 1;
  }

  if (!DRY_RUN) {
    const { data: activeRows, error: activeError } = await supabase
      .from("enrollments")
      .select("student_id")
      .eq("status", "active");
    if (activeError) throw new Error(activeError.message);

    const activeStudentIds = [
      ...new Set((activeRows ?? []).map((row) => row.student_id)),
    ];

    if (activeStudentIds.length > 0) {
      const { data: activated, error } = await supabase
        .from("students")
        .update({ status: "active" })
        .in("id", activeStudentIds)
        .neq("status", "active")
        .select("id");
      if (error) throw new Error(error.message);
      report.studentsActivated = activated?.length ?? 0;
    }

    const { data: allStudents, error: allError } = await supabase
      .from("students")
      .select("id, status");
    if (allError) throw new Error(allError.message);

    const activeSet = new Set(activeStudentIds);
    const toInactivate = (allStudents ?? [])
      .filter((student) => student.status === "active" && !activeSet.has(student.id))
      .map((student) => student.id);

    if (toInactivate.length > 0) {
      const { data: inactivated, error } = await supabase
        .from("students")
        .update({ status: "inactive" })
        .in("id", toInactivate)
        .select("id");
      if (error) throw new Error(error.message);
      report.studentsInactivated = inactivated?.length ?? 0;
    }
  }

  const { data: finalActiveEnrollments } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("status", "active");
  const { count: expiredCount } = await supabase
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("status", "expired");
  const { count: cancelledCount } = await supabase
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("status", "cancelled");

  console.log(
    JSON.stringify(
      {
        dryRun: DRY_RUN,
        productId: PRODUCT_ID,
        courseId: course.id,
        report,
        after: {
          activeEnrollments: finalActiveEnrollments?.length ?? 0,
          activeStudents: new Set(
            (finalActiveEnrollments ?? []).map((row) => row.student_id),
          ).size,
          expiredEnrollments: expiredCount ?? 0,
          cancelledEnrollments: cancelledCount ?? 0,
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
