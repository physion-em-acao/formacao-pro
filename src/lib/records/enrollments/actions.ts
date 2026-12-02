"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import { enrollmentFormSchema, type EnrollmentFormInput } from "./schemas";

export async function createEnrollment(
  input: EnrollmentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = enrollmentFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados da matrícula inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("enrollments")
    .insert({
      student_id: parsed.data.student_id,
      course_id: parsed.data.course_id,
      status: parsed.data.status,
      expires_at: emptyToNull(parsed.data.expires_at),
      cancelled_at:
        parsed.data.status === "cancelled" ? new Date().toISOString() : null,
      eduzz_transaction_id: emptyToNull(parsed.data.eduzz_transaction_id),
    })
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Já existe matrícula para este aluno neste curso."
          : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "enrollment.create",
    entityType: "enrollment",
    entityId: data.id,
  });

  revalidatePath("/admin/matriculas");
  revalidatePath("/admin");
  return { ok: true, id: data.id };
}

export async function updateEnrollment(
  id: string,
  input: EnrollmentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = enrollmentFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados da matrícula inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("enrollments")
    .update({
      student_id: parsed.data.student_id,
      course_id: parsed.data.course_id,
      status: parsed.data.status,
      expires_at: emptyToNull(parsed.data.expires_at),
      cancelled_at:
        parsed.data.status === "cancelled" ? new Date().toISOString() : null,
      eduzz_transaction_id: emptyToNull(parsed.data.eduzz_transaction_id),
    })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "Já existe matrícula para este aluno neste curso."
          : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "enrollment.update",
    entityType: "enrollment",
    entityId: id,
  });

  revalidatePath("/admin/matriculas");
  revalidatePath(`/admin/matriculas/${id}`);
  revalidatePath("/admin");
  return { ok: true, id };
}
