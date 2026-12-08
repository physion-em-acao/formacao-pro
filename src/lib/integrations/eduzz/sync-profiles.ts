import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

import {
  getEduzzAccessToken,
  getEduzzSale,
  listEduzzSales,
  type EduzzBuyer,
  type EduzzBuyerAddress,
} from "./client";
import {
  resolveOrCreateStudent,
  type StudentAddressInput,
} from "./students";

export type SyncProfilesReport = {
  checked: number;
  updated: number;
  skipped: number;
  missingSource: number;
  errors: string[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fromBuyerAddress(
  address: EduzzBuyerAddress | null | undefined,
): StudentAddressInput | null {
  if (!address) return null;
  return {
    street: address.street ?? null,
    number: address.number ?? null,
    complement: address.complement ?? null,
    neighborhood: address.neighborhood ?? null,
    city: address.city ?? null,
    state: address.state ?? null,
    postalCode: address.zipCode ?? null,
  };
}

function needsProfileEnrichment(student: {
  cpf: string | null;
  address_street: string | null;
  phone: string | null;
}): boolean {
  return (
    !student.cpf?.trim() ||
    !student.address_street?.trim() ||
    !student.phone?.trim()
  );
}

function profileFromBuyer(buyer: EduzzBuyer | undefined) {
  return {
    buyerId: buyer?.id ? String(buyer.id) : null,
    email: buyer?.email?.toLowerCase() ?? null,
    fullName: buyer?.name ?? null,
    phone: buyer?.phone ?? buyer?.phone2 ?? null,
    document: buyer?.document ?? null,
    address: fromBuyerAddress(buyer?.address),
  };
}

async function findSaleIdByEmail(
  accessToken: string,
  email: string,
): Promise<string | null> {
  const normalized = email.toLowerCase();
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const response = await listEduzzSales({
      startDate: "2023-01-01",
      endDate: new Date().toISOString().slice(0, 10),
      page,
      accessToken,
    });
    totalPages = response.pages ?? 1;

    for (const item of response.items ?? []) {
      if (item.buyer?.email?.toLowerCase() === normalized) {
        return item.id;
      }
    }

    page += 1;
    await sleep(1200);
  }

  return null;
}

/**
 * Atualiza CPF, telefone e endereço dos alunos a partir da Eduzz
 * (detalhe da venda; listagem como fallback quando não há ledger local).
 */
export async function syncStudentProfilesFromEduzz(
  supabase: SupabaseClient<Database>,
  params: { dryRun?: boolean; onlyMissing?: boolean } = {},
): Promise<SyncProfilesReport> {
  const onlyMissing = params.onlyMissing ?? true;
  const report: SyncProfilesReport = {
    checked: 0,
    updated: 0,
    skipped: 0,
    missingSource: 0,
    errors: [],
  };

  const { data: students, error } = await supabase
    .from("students")
    .select(
      "id, email, cpf, phone, full_name, eduzz_buyer_id, address_street, address_number, address_complement, address_neighborhood, address_city, address_state, address_postal_code",
    )
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  const accessToken = await getEduzzAccessToken();

  for (const student of students ?? []) {
    report.checked += 1;

    if (onlyMissing && !needsProfileEnrichment(student)) {
      report.skipped += 1;
      continue;
    }

    try {
      const { data: saleRows } = await supabase
        .from("eduzz_sales")
        .select("eduzz_sale_id")
        .eq("student_id", student.id)
        .order("created_at", { ascending: false })
        .limit(1);

      let saleId = saleRows?.[0]?.eduzz_sale_id ?? null;
      if (!saleId && student.email) {
        saleId = await findSaleIdByEmail(accessToken, student.email);
      }

      if (!saleId) {
        report.missingSource += 1;
        continue;
      }

      const sale = await getEduzzSale(saleId, accessToken);
      await sleep(2100);

      const fromSale = profileFromBuyer(sale.buyer);
      const profile = {
        buyerId: fromSale.buyerId ?? student.eduzz_buyer_id,
        email: fromSale.email ?? student.email,
        fullName: fromSale.fullName ?? student.full_name,
        phone: fromSale.phone ?? student.phone,
        document: fromSale.document ?? student.cpf,
        address: fromSale.address,
      };

      if (params.dryRun) {
        report.updated += 1;
        continue;
      }

      await resolveOrCreateStudent(supabase, profile);
      report.updated += 1;
    } catch (err) {
      report.errors.push(
        err instanceof Error
          ? `${student.email}: ${err.message}`
          : `Falha no aluno ${student.id}`,
      );
    }
  }

  return report;
}
