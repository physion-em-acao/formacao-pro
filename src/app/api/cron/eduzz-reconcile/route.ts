import { getServerEnv } from "@/lib/env/server";
import { reconcileEduzzSales } from "@/lib/integrations/eduzz/reconcile";
import { reconcileEduzzSubscriptions } from "@/lib/integrations/eduzz/reconcile-subscriptions";
import { createAdminClient } from "@/lib/supabase/admin";

function unauthorized() {
  return Response.json({ ok: false, error: "Não autorizado." }, { status: 401 });
}

/**
 * Rotina de reconciliação Eduzz.
 * Auth: Authorization: Bearer <EDUZZ_RECONCILE_SECRET>
 * Body opcional: { mode, startDate, endDate, dryRun }
 * mode: "sales" | "subscriptions" | "both" (default: both)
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
  let mode: "sales" | "subscriptions" | "both" = "both";

  try {
    const body = (await request.json().catch(() => ({}))) as {
      startDate?: string;
      endDate?: string;
      dryRun?: boolean;
      mode?: "sales" | "subscriptions" | "both";
    };

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    endDate = (body.endDate ?? now.toISOString()).slice(0, 10);
    startDate = (body.startDate ?? weekAgo.toISOString()).slice(0, 10);
    dryRun = Boolean(body.dryRun);
    if (
      body.mode === "sales" ||
      body.mode === "subscriptions" ||
      body.mode === "both"
    ) {
      mode = body.mode;
    }
  } catch {
    return Response.json({ ok: false, error: "Body inválido." }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const report: Record<string, unknown> = {};

    if (mode === "sales" || mode === "both") {
      report.sales = await reconcileEduzzSales(supabase, {
        startDate,
        endDate,
        dryRun,
      });
    }

    if (mode === "subscriptions" || mode === "both") {
      // Assinaturas: janela ampla por padrão (estado atual via filterBy=update).
      report.subscriptions = await reconcileEduzzSubscriptions(supabase, {
        startDate: mode === "both" ? "2020-01-01" : startDate,
        endDate,
        dryRun,
      });
    }

    return Response.json({ ok: true, mode, report });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha na reconciliação";
    console.error("[eduzz.reconcile]", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
