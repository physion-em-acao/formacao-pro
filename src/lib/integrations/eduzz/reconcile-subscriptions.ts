import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { recordAudit } from "@/lib/audit/record";
import type { Database, EnrollmentStatus } from "@/types/database";

import {
  listEduzzSubscriptions,
  type EduzzSubscriptionListItem,
} from "./client";
import { revokesAccess } from "./events";
import { expandCourseByProduct } from "./products";

export interface SubscriptionReconcileReport {
  checked: number;
  matched: number;
  updated: number;
  unchanged: number;
  unmatched: number;
  studentsSynced: number;
  byTargetStatus: Record<string, number>;
  errors: string[];
  samples: Array<{
    email: string | null;
    from: string;
    to: EnrollmentStatus;
    subscriptionId: string;
  }>;
}

/** Status atual da assinatura → status local da matrícula. */
export function mapSubscriptionStatus(
  status: string,
): EnrollmentStatus | null {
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
    // Atraso/suspensão: remove acesso sem cancelamento definitivo.
    return "overdue";
  }
  if (normalized === "canceled" || normalized === "cancelled") {
    return "cancelled";
  }
  if (normalized === "finished") {
    return "completed";
  }
  return null;
}

function productIdsOf(sub: EduzzSubscriptionListItem): string[] {
  return (sub.products ?? [])
    .map((product) => (product.id ? String(product.id) : null))
    .filter((id): id is string => Boolean(id));
}

async function findEnrollmentForSubscription(
  supabase: SupabaseClient<Database>,
  sub: EduzzSubscriptionListItem,
  courseIds: string[],
) {
  if (courseIds.length === 0) return null;

  const { data: byContract } = await supabase
    .from("enrollments")
    .select("id, status, student_id, course_id")
    .eq("eduzz_contract_id", String(sub.id))
    .in("course_id", courseIds)
    .maybeSingle();
  if (byContract) return byContract;

  const invoiceId = sub.firstInvoiceId ? String(sub.firstInvoiceId) : null;
  if (invoiceId) {
    const { data: bySale } = await supabase
      .from("enrollments")
      .select("id, status, student_id, course_id")
      .in("course_id", courseIds)
      .or(
        `eduzz_sale_id.eq.${invoiceId},eduzz_transaction_id.eq.${invoiceId},eduzz_invoice_id.eq.${invoiceId}`,
      )
      .limit(1)
      .maybeSingle();
    if (bySale) return bySale;
  }

  const email = sub.client?.email?.toLowerCase();
  if (!email) return null;

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (!student) return null;

  const { data: byStudent } = await supabase
    .from("enrollments")
    .select("id, status, student_id, course_id")
    .eq("student_id", student.id)
    .in("course_id", courseIds)
    .order("enrolled_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return byStudent;
}

/**
 * Reconcilia matrículas com o estado atual das assinaturas Eduzz.
 * Fonte de verdade: GET /myeduzz/v1/subscriptions
 */
export async function reconcileEduzzSubscriptions(
  supabase: SupabaseClient<Database>,
  params?: {
    startDate?: string;
    endDate?: string;
    dryRun?: boolean;
  },
): Promise<SubscriptionReconcileReport> {
  const report: SubscriptionReconcileReport = {
    checked: 0,
    matched: 0,
    updated: 0,
    unchanged: 0,
    unmatched: 0,
    studentsSynced: 0,
    byTargetStatus: {},
    errors: [],
    samples: [],
  };

  const startDate = params?.startDate ?? "2020-01-01";
  const endDate = params?.endDate ?? new Date().toISOString().slice(0, 10);
  const dryRun = Boolean(params?.dryRun);

  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("id, eduzz_product_id")
    .not("eduzz_product_id", "is", null);

  if (coursesError) throw new Error(coursesError.message);

  const courseByProduct = expandCourseByProduct(
    new Map(
      (courses ?? [])
        .filter((course) => course.eduzz_product_id)
        .map((course) => [String(course.eduzz_product_id), course.id]),
    ),
  );

  let page = 1;
  let totalPages = 1;
  const touchedStudentIds = new Set<string>();

  while (page <= totalPages) {
    const response = await listEduzzSubscriptions({
      startDate,
      endDate,
      page,
      filterBy: "update",
    });
    totalPages = response.pages ?? 1;

    for (const sub of response.items ?? []) {
      report.checked += 1;
      const targetStatus = mapSubscriptionStatus(sub.status);
      if (!targetStatus) continue;

      const productIds = productIdsOf(sub).filter((id) =>
        courseByProduct.has(id),
      );
      if (productIds.length === 0) continue;

      const courseIds = productIds
        .map((id) => courseByProduct.get(id))
        .filter((id): id is string => Boolean(id));

      try {
        const enrollment = await findEnrollmentForSubscription(
          supabase,
          sub,
          courseIds,
        );
        if (!enrollment) {
          report.unmatched += 1;
          continue;
        }

        report.matched += 1;
        report.byTargetStatus[targetStatus] =
          (report.byTargetStatus[targetStatus] ?? 0) + 1;
        touchedStudentIds.add(enrollment.student_id);

        if (enrollment.status === targetStatus) {
          // Ainda assim vincula o contract id se estiver faltando.
          if (!dryRun) {
            await supabase
              .from("enrollments")
              .update({
                eduzz_contract_id: String(sub.id),
                eduzz_invoice_id:
                  sub.firstInvoiceId != null
                    ? String(sub.firstInvoiceId)
                    : undefined,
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

        if (dryRun) {
          report.updated += 1;
          continue;
        }

        const now = new Date().toISOString();
        const { error } = await supabase
          .from("enrollments")
          .update({
            status: targetStatus,
            eduzz_contract_id: String(sub.id),
            eduzz_invoice_id:
              sub.firstInvoiceId != null
                ? String(sub.firstInvoiceId)
                : undefined,
            cancelled_at: targetStatus === "cancelled" ? now : null,
            expires_at: revokesAccess(targetStatus) ? now : null,
          })
          .eq("id", enrollment.id);

        if (error) throw new Error(error.message);

        await recordAudit(supabase, {
          actorId: null,
          action: "eduzz.subscriptions.status_fixed",
          entityType: "enrollment",
          entityId: enrollment.id,
          metadata: {
            subscriptionId: sub.id,
            firstInvoiceId: sub.firstInvoiceId ?? null,
            from: enrollment.status,
            to: targetStatus,
            eduzzStatus: sub.status,
          },
        });

        report.updated += 1;
      } catch (err) {
        report.errors.push(
          err instanceof Error
            ? err.message
            : `Erro na assinatura ${sub.id}`,
        );
      }
    }

    page += 1;
  }

  if (!dryRun) {
    report.studentsSynced = await syncStudentStatusFromEnrollments(supabase);
  }

  return report;
}

/** Aluno ativo somente se tiver ao menos uma matrícula ativa. */
export async function syncStudentStatusFromEnrollments(
  supabase: SupabaseClient<Database>,
): Promise<number> {
  const { data: activeRows, error: activeError } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("status", "active");
  if (activeError) throw new Error(activeError.message);

  const activeStudentIds = [
    ...new Set((activeRows ?? []).map((row) => row.student_id)),
  ];

  let changed = 0;

  if (activeStudentIds.length > 0) {
    const { data: activated, error } = await supabase
      .from("students")
      .update({ status: "active" })
      .in("id", activeStudentIds)
      .neq("status", "active")
      .select("id");
    if (error) throw new Error(error.message);
    changed += activated?.length ?? 0;
  }

  // Desativa quem não tem matrícula ativa.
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
    changed += inactivated?.length ?? 0;
  }

  return changed;
}
