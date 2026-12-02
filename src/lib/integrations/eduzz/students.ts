import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export interface ResolveStudentInput {
  buyerId: string | null;
  email: string | null;
  fullName: string | null;
  phone: string | null;
}

/**
 * Identifica aluno por eduzz_buyer_id e e-mail, evitando duplicidades.
 */
export async function resolveOrCreateStudent(
  supabase: SupabaseClient<Database>,
  input: ResolveStudentInput,
): Promise<{ id: string; created: boolean }> {
  if (!input.email && !input.buyerId) {
    throw new Error("Evento sem e-mail nem identificador externo do comprador.");
  }

  if (input.buyerId) {
    const { data: byBuyer } = await supabase
      .from("students")
      .select("id, email")
      .eq("eduzz_buyer_id", input.buyerId)
      .maybeSingle();

    if (byBuyer) {
      const patch: Database["public"]["Tables"]["students"]["Update"] = {
        status: "active",
      };
      if (input.fullName) patch.full_name = input.fullName;
      if (input.phone) patch.phone = input.phone;
      if (input.email && input.email !== byBuyer.email) {
        // Mantém e-mail existente se já houver; só atualiza se vazio.
      } else if (input.email) {
        patch.email = input.email;
      }

      await supabase.from("students").update(patch).eq("id", byBuyer.id);
      return { id: byBuyer.id, created: false };
    }
  }

  if (input.email) {
    const email = input.email.toLowerCase();
    const { data: byEmail } = await supabase
      .from("students")
      .select("id, eduzz_buyer_id")
      .eq("email", email)
      .maybeSingle();

    if (byEmail) {
      const patch: Database["public"]["Tables"]["students"]["Update"] = {
        status: "active",
      };
      if (input.fullName) patch.full_name = input.fullName;
      if (input.phone) patch.phone = input.phone;
      if (input.buyerId && !byEmail.eduzz_buyer_id) {
        patch.eduzz_buyer_id = input.buyerId;
      }

      await supabase.from("students").update(patch).eq("id", byEmail.id);
      return { id: byEmail.id, created: false };
    }

    const { data: created, error } = await supabase
      .from("students")
      .insert({
        email,
        full_name: input.fullName ?? email,
        phone: input.phone,
        eduzz_buyer_id: input.buyerId,
        status: "active",
      })
      .select("id")
      .single();

    if (error || !created) {
      throw new Error(error?.message ?? "Falha ao criar aluno.");
    }

    return { id: created.id, created: true };
  }

  throw new Error("Não foi possível resolver o aluno.");
}
