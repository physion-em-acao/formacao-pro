import { getServerEnv } from "@/lib/env/server";
import { syncEduzzSaleDates } from "@/lib/integrations/eduzz/enrich-sale-dates";
import { reconcileEduzzSales } from "@/lib/integrations/eduzz/reconcile";
import { reconcileEduzzSubscriptions } from "@/lib/integrations/eduzz/reconcile-subscriptions";
import { syncStudentProfilesFromEduzz } from "@/lib/integrations/eduzz/sync-profiles";
import { createAdminClient } from "@/lib/supabase/admin";

function unauthorized() {
  return Response.json({ ok: false, error: "Não autorizado." }, { status: 401 });
}

type ReconcileMode =
  | "sales"
  | "subscriptions"
  | "both"
  | "profiles"
  | "sale-dates";

/**
 * Rotina de reconciliação Eduzz.
 * Auth: Authorization: Bearer <EDUZZ_RECONCILE_SECRET>
 * Body opcional: { mode, startDate, endDate, dryRun, limit }
 * mode: "sales" | "subscriptions" | "both" | "profiles" | "sale-dates"
 * default: both (e ainda completa um lote de datas de fatura)
 */
export async function POST(request: Request) {
  const env = getServerEnv();
  if (!env.EDUZZ_RECONCILE_SECRET) {
    return Response.json(
      { ok: false, error: "EDUZZ_RECONCILE_SECRET não configurada." },
      { status: 503 },
    );
  }

  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token || token !== env.EDUZZ_RECONCILE_SECRET) {
    return unauthorized();
  }

  let startDate: string;
  let endDate: string;
  let dryRun = false;
  let mode: ReconcileMode = "both";
  let limit = 40;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      startDate?: string;
      endDate?: string;
      dryRun?: boolean;
      mode?: ReconcileMode;
      limit?: number;
    };

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    endDate = (body.endDate ?? now.toISOString()).slice(0, 10);
    startDate = (body.startDate ?? weekAgo.toISOString()).slice(0, 10);
    dryRun = Boolean(body.dryRun);
    if (typeof body.limit === "number" && Number.isFinite(body.limit)) {
      limit = body.limit;
    }
    if (
      body.mode === "sales" ||
      body.mode === "subscriptions" ||
      body.mode === "both" ||
      body.mode === "profiles" ||
      body.mode === "sale-dates"
    ) {
      mode = body.mode;
    }
  } catch {
    return Response.json({ ok: false, error: "Body inválido." }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const report: Record<string, unknown> = {};

    if (mode === "profiles") {
      report.profiles = await syncStudentProfilesFromEduzz(supabase, {
        dryRun,
        onlyMissing: true,
      });
      return Response.json({ ok: true, mode, report });
    }

    if (mode === "sale-dates") {
      report.saleDates = await syncEduzzSaleDates(supabase, {
        dryRun,
        limit,
      });
      return Response.json({ ok: true, mode, report });
    }

    if (mode === "sales" || mode === "both") {
      report.sales = await reconcileEduzzSales(supabase, {
        startDate,
        endDate,
        dryRun,
      });
    }

    if (mode === "subscriptions" || mode === "both") {
      report.subscriptions = await reconcileEduzzSubscriptions(supabase, {
        startDate: mode === "both" ? "2020-01-01" : startDate,
        endDate,
        dryRun,
      });
    }

    // Completa datas de fatura em lote (não bloqueia a UI do admin).
    if (mode === "both" && !dryRun) {
      try {
        report.saleDates = await syncEduzzSaleDates(supabase, {
          limit: Math.min(limit, 25),
        });
      } catch (err) {
        report.saleDates = {
          error: err instanceof Error ? err.message : "Falha no sync de datas",
        };
      }
    }

    return Response.json({ ok: true, mode, report });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha na reconciliação";
    console.error("[eduzz.reconcile]", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
