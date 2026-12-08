/** Formata CPF para exibição (000.000.000-00). */
export function formatCpf(value: string | null | undefined): string {
  if (!value) return "—";
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11) return value;
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

/** Formata CEP para exibição (00000-000). */
export function formatPostalCode(value: string | null | undefined): string {
  if (!value) return "—";
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 8) return value;
  return digits.replace(/(\d{5})(\d{3})/, "$1-$2");
}

export function formatStudentAddress(student: {
  address_street: string | null;
  address_number: string | null;
  address_complement: string | null;
  address_neighborhood: string | null;
  address_city: string | null;
  address_state: string | null;
  address_postal_code: string | null;
}): string | null {
  const line1 = [
    student.address_street,
    student.address_number,
    student.address_complement,
  ]
    .filter(Boolean)
    .join(", ");

  const line2 = [
    student.address_neighborhood,
    [student.address_city, student.address_state].filter(Boolean).join(" - "),
    student.address_postal_code
      ? formatPostalCode(student.address_postal_code)
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const full = [line1, line2].filter(Boolean).join(" — ");
  return full || null;
}

/** Datas de fatura Eduzz: usa o calendário UTC para bater com o MyEduzz. */
export function formatDatePtBr(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function formatDateTimePtBr(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
}

export function formatMoneyCents(
  amountCents: number,
  currency = "BRL",
): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency || "BRL",
  }).format(amountCents / 100);
}
