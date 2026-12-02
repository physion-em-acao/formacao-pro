"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import { studentFormSchema, type StudentFormInput } from "./schemas";

export async function createStudent(
  input: StudentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = studentFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do aluno inválidos." };
  }

  const supabase = await createClient();
  const payload = {
    full_name: parsed.data.full_name,
    email: parsed.data.email.toLowerCase(),
    phone: emptyToNull(parsed.data.phone),
    status: parsed.data.status,
    email_opt_in: parsed.data.email_opt_in,
    whatsapp_opt_in: parsed.data.whatsapp_opt_in,
    eduzz_buyer_id: emptyToNull(parsed.data.eduzz_buyer_id),
    notes: emptyToNull(parsed.data.notes),
  };

  const { data, error } = await supabase
    .from("students")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "E-mail ou ID Eduzz já cadastrado." : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "student.create",
    entityType: "student",
    entityId: data.id,
  });

  revalidatePath("/admin/alunos");
  revalidatePath("/admin");
  return { ok: true, id: data.id };
}

export async function updateStudent(
  id: string,
  input: StudentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = studentFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do aluno inválidos." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("students")
    .update({
      full_name: parsed.data.full_name,
      email: parsed.data.email.toLowerCase(),
      phone: emptyToNull(parsed.data.phone),
      status: parsed.data.status,
      email_opt_in: parsed.data.email_opt_in,
      whatsapp_opt_in: parsed.data.whatsapp_opt_in,
      eduzz_buyer_id: emptyToNull(parsed.data.eduzz_buyer_id),
      notes: emptyToNull(parsed.data.notes),
    })
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error: error.code === "23505" ? "E-mail ou ID Eduzz já cadastrado." : error.message,
    };
  }

  await recordAudit(supabase, {
    actorId: session.userId,
    action: "student.update",
    entityType: "student",
    entityId: id,
  });

  revalidatePath("/admin/alunos");
  revalidatePath(`/admin/alunos/${id}`);
  revalidatePath("/admin");
  return { ok: true, id };
}
