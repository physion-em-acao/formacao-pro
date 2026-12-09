"use server";

import { revalidatePath } from "next/cache";

import { recordAudit } from "@/lib/audit/record";
import { requirePermission } from "@/lib/auth/session";
import { emptyToNull, type ActionResult } from "@/lib/records/shared";
import { createClient } from "@/lib/supabase/server";

import { studentFormSchema, type StudentFormInput } from "./schemas";

function digitsOrNull(value: string): string | null {
  return emptyToNull(value.replace(/\D/g, ""));
}

function toStudentPayload(data: StudentFormInput) {
  return {
    full_name: data.full_name,
    email: data.email.toLowerCase(),
    phone: digitsOrNull(data.phone),
    cpf: digitsOrNull(data.cpf),
    address_street: emptyToNull(data.address_street),
    address_number: emptyToNull(data.address_number),
    address_complement: emptyToNull(data.address_complement),
    address_neighborhood: emptyToNull(data.address_neighborhood),
    address_city: emptyToNull(data.address_city),
    address_state: emptyToNull(data.address_state.toUpperCase()),
    address_postal_code: digitsOrNull(data.address_postal_code),
    status: data.status,
    email_opt_in: data.email_opt_in,
    whatsapp_opt_in: data.whatsapp_opt_in,
    eduzz_buyer_id: emptyToNull(data.eduzz_buyer_id),
    notes: emptyToNull(data.notes),
  };
}

export async function createStudent(
  input: StudentFormInput,
): Promise<ActionResult> {
  const session = await requirePermission("records:view");
  const parsed = studentFormSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, error: "Dados do aluno inválidos." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("students")
    .insert(toStudentPayload(parsed.data))
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "E-mail, CPF ou ID Eduzz já cadastrado."
          : error.message,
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
    .update(toStudentPayload(parsed.data))
    .eq("id", id);

  if (error) {
    return {
      ok: false,
      error:
        error.code === "23505"
          ? "E-mail, CPF ou ID Eduzz já cadastrado."
          : error.message,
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
