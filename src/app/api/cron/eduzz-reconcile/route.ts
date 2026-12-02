import { getServerEnv } from "@/lib/env/server";
import { reconcileEduzzSales } from "@/lib/integrations/eduzz/reconcile";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

function unauthorized() {
  return Response.json({ ok: false, error: "Não autorizado." }, { status: 401 });
}

/**
 * Rotina de reconciliação (vendas oficiais vs matrículas).
 * Auth: Authorization: Bearer <EDUZZ_RECONCILE_SECRET>
 * Body opcional: { startDate, endDate, dryRun }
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

  try {
    const body = (await request.json().catch(() => ({}))) as {
      startDate?: string;
      endDate?: string;
      dryRun?: boolean;
    };

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    endDate = body.endDate ?? now.toISOString();
    startDate = body.startDate ?? weekAgo.toISOString();
    dryRun = Boolean(body.dryRun);
  } catch {
    return Response.json({ ok: false, error: "Body inválido." }, { status: 400 });
  }

  try {
    const supabase = createAdminClient();
    const report = await reconcileEduzzSales(supabase, {
      startDate,
      endDate,
      dryRun,
    });
    return Response.json({ ok: true, report });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Falha na reconciliação";
    console.error("[eduzz.reconcile]", message);
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
