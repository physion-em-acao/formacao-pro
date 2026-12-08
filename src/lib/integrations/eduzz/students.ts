import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export interface StudentAddressInput {
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
}

export interface ResolveStudentInput {
  buyerId: string | null;
  email: string | null;
  fullName: string | null;
  phone: string | null;
  document?: string | null;
  address?: StudentAddressInput | null;
}

type StudentRow = Pick<
  Database["public"]["Tables"]["students"]["Row"],
  | "id"
  | "email"
  | "cpf"
  | "phone"
  | "full_name"
  | "eduzz_buyer_id"
  | "address_street"
  | "address_number"
  | "address_complement"
  | "address_neighborhood"
  | "address_city"
  | "address_state"
  | "address_postal_code"
>;

const STUDENT_PROFILE_SELECT =
  "id, email, cpf, phone, full_name, eduzz_buyer_id, address_street, address_number, address_complement, address_neighborhood, address_city, address_state, address_postal_code";

function clean(value: string | null | undefined): string | null {
  const text = value?.trim();
  return text ? text : null;
}

function fillIfEmpty(
  current: string | null | undefined,
  next: string | null | undefined,
): string | undefined {
  if (current?.trim()) return undefined;
  const value = clean(next);
  return value ?? undefined;
}

function buildProfilePatch(
  current: StudentRow,
  input: ResolveStudentInput,
): Database["public"]["Tables"]["students"]["Update"] {
  const document = clean(input.document);
  const address = input.address;
  const patch: Database["public"]["Tables"]["students"]["Update"] = {
    status: "active",
  };

  if (input.fullName?.trim()) patch.full_name = input.fullName.trim();

  const phone = fillIfEmpty(current.phone, input.phone);
  if (phone) patch.phone = phone;
  else if (input.phone?.trim() && !current.phone?.trim()) {
    patch.phone = input.phone.trim();
  }

  const cpf = fillIfEmpty(current.cpf, document);
  if (cpf) patch.cpf = cpf;

  if (input.buyerId && !current.eduzz_buyer_id) {
    patch.eduzz_buyer_id = input.buyerId;
  }

  if (input.email && !current.email) {
    patch.email = input.email.toLowerCase();
  }

  if (address) {
    const street = fillIfEmpty(current.address_street, address.street);
    if (street) patch.address_street = street;

    const number = fillIfEmpty(current.address_number, address.number);
    if (number) patch.address_number = number;

    const complement = fillIfEmpty(
      current.address_complement,
      address.complement,
    );
    if (complement) patch.address_complement = complement;

    const neighborhood = fillIfEmpty(
      current.address_neighborhood,
      address.neighborhood,
    );
    if (neighborhood) patch.address_neighborhood = neighborhood;

    const city = fillIfEmpty(current.address_city, address.city);
    if (city) patch.address_city = city;

    const state = fillIfEmpty(current.address_state, address.state);
    if (state) patch.address_state = state;

    const postal = fillIfEmpty(
      current.address_postal_code,
      address.postalCode,
    );
    if (postal) patch.address_postal_code = postal;
  }

  return patch;
}

/**
 * Identifica aluno por eduzz_buyer_id e e-mail, evitando duplicidades.
 * Preenche CPF/endereço vazios com dados da Eduzz (não sobrescreve manual).
 */
export async function resolveOrCreateStudent(
  supabase: SupabaseClient<Database>,
  input: ResolveStudentInput,
): Promise<{ id: string; created: boolean; updated: boolean }> {
  if (!input.email && !input.buyerId) {
    throw new Error("Evento sem e-mail nem identificador externo do comprador.");
  }

  const document = clean(input.document);

  if (input.buyerId) {
    const { data: byBuyer } = await supabase
      .from("students")
      .select(STUDENT_PROFILE_SELECT)
      .eq("eduzz_buyer_id", input.buyerId)
      .maybeSingle();

    if (byBuyer) {
      const patch = buildProfilePatch(byBuyer, input);
      const { error } = await supabase
        .from("students")
        .update(patch)
        .eq("id", byBuyer.id);
      if (error) throw new Error(error.message);
      return { id: byBuyer.id, created: false, updated: true };
    }
  }

  if (input.email) {
    const email = input.email.toLowerCase();
    const { data: byEmail } = await supabase
      .from("students")
      .select(STUDENT_PROFILE_SELECT)
      .eq("email", email)
      .maybeSingle();

    if (byEmail) {
      const patch = buildProfilePatch(byEmail, input);
      const { error } = await supabase
        .from("students")
        .update(patch)
        .eq("id", byEmail.id);
      if (error) throw new Error(error.message);
      return { id: byEmail.id, created: false, updated: true };
    }

    const address = input.address;
    const { data: created, error } = await supabase
      .from("students")
      .insert({
        email,
        full_name: clean(input.fullName) ?? email,
        phone: clean(input.phone),
        cpf: document,
        eduzz_buyer_id: input.buyerId,
        status: "active",
        address_street: clean(address?.street),
        address_number: clean(address?.number),
        address_complement: clean(address?.complement),
        address_neighborhood: clean(address?.neighborhood),
        address_city: clean(address?.city),
        address_state: clean(address?.state),
        address_postal_code: clean(address?.postalCode),
      })
      .select("id")
      .single();

    if (error || !created) {
      throw new Error(error?.message ?? "Falha ao criar aluno.");
    }

    return { id: created.id, created: true, updated: false };
  }

  throw new Error("Não foi possível resolver o aluno.");
}
