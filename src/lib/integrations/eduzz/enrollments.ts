import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database, EnrollmentStatus } from "@/types/database";

import { revokesAccess } from "./events";
import { canonicalEduzzProductIds } from "./products";
import type { EduzzNormalizedEvent } from "./types";

export async function findCoursesForEvent(
  supabase: SupabaseClient<Database>,
  event: EduzzNormalizedEvent,
): Promise<Array<{ id: string; key: string }>> {
  const found: Array<{ id: string; key: string }> = [];

  if (event.productIds.length > 0) {
    const { data } = await supabase
      .from("courses")
      .select("id, eduzz_product_id")
      .in("eduzz_product_id", canonicalEduzzProductIds(event.productIds));

    for (const course of data ?? []) {
      if (course.eduzz_product_id) {
        found.push({ id: course.id, key: course.eduzz_product_id });
      }
    }
  }

  if (event.nutrorCourseHashes.length > 0) {
    const { data } = await supabase
      .from("courses")
      .select("id, nutror_course_hash")
      .in("nutror_course_hash", event.nutrorCourseHashes);

    for (const course of data ?? []) {
      if (course.nutror_course_hash) {
        found.push({ id: course.id, key: course.nutror_course_hash });
      }
    }
  }

  const unique = new Map(found.map((item) => [item.id, item]));
  return [...unique.values()];
}

export async function upsertEnrollment(params: {
  supabase: SupabaseClient<Database>;
  studentId: string;
  courseId: string;
  status: EnrollmentStatus;
  event: EduzzNormalizedEvent;
}): Promise<{ id: string; created: boolean }> {
  const { supabase, studentId, courseId, status, event } = params;
  const now = new Date().toISOString();

  const { data: existing } = await supabase
    .from("enrollments")
    .select("id, status")
    .eq("student_id", studentId)
    .eq("course_id", courseId)
    .maybeSingle();

  const enrolledAt = event.occurredAt ?? now;

  const row: Database["public"]["Tables"]["enrollments"]["Insert"] = {
    student_id: studentId,
    course_id: courseId,
    status,
    enrolled_at: enrolledAt,
    eduzz_transaction_id: event.transactionId,
    eduzz_invoice_id: event.invoiceId,
    eduzz_contract_id: event.contractId,
    eduzz_sale_id: event.saleId,
    sale_amount_cents: event.amountCents,
    sale_currency: event.currency ?? "BRL",
    cancelled_at: status === "cancelled" ? now : null,
    expires_at: revokesAccess(status) ? now : null,
  };

  if (existing) {
    const { error } = await supabase
      .from("enrollments")
      .update({
        status: row.status,
        eduzz_transaction_id: row.eduzz_transaction_id ?? undefined,
        eduzz_invoice_id: row.eduzz_invoice_id ?? undefined,
        eduzz_contract_id: row.eduzz_contract_id ?? undefined,
        eduzz_sale_id: row.eduzz_sale_id ?? undefined,
        sale_amount_cents:
          event.amountCents != null ? event.amountCents : undefined,
        sale_currency: event.currency ?? undefined,
        cancelled_at: row.cancelled_at,
        expires_at: revokesAccess(status) ? now : undefined,
        // Preserva enrolled_at original da compra em updates de status.
      })
      .eq("id", existing.id);

    if (error) throw new Error(error.message);
    return { id: existing.id, created: false };
  }

  const { data: created, error } = await supabase
    .from("enrollments")
    .insert(row)
    .select("id")
    .single();

  if (error || !created) {
    throw new Error(error?.message ?? "Falha ao criar matrícula.");
  }

  return { id: created.id, created: true };
}
