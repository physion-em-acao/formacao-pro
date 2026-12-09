/** Formata CPF para exibição (000.000.000-00). */
export function formatCpf(value: string | null | undefined): string {
  if (!value) return "—";
  const digits = value.replace(/\D/g, "");
  if (digits.length !== 11) return value;
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

/** Iniciais (primeiro + último nome) para avatares. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase() || "?";
}

function phoneDigits(phone: string | null | undefined): string | null {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits.length >= 10 ? digits : null;
}

/** Link wa.me; números nacionais (10–11 dígitos) recebem DDI 55. */
export function toWhatsAppHref(phone: string | null | undefined): string | null {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

export function toTelHref(phone: string | null | undefined): string | null {
  const digits = phoneDigits(phone);
  return digits ? `tel:+${digits.length <= 11 ? `55${digits}` : digits}` : null;
}

/** Máscara progressiva de CPF para inputs (aceita digitação parcial). */
export function maskCpf(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
}

/**
 * Máscara progressiva de telefone BR: (11) 1234-5678 ou (11) 91234-5678.
 * Remove o DDI 55 de números vindos da Eduzz (12–13 dígitos).
 */
export function maskPhone(value: string): string {
  let d = value.replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function formatPhone(value: string | null | undefined): string {
  return value?.trim() ? maskPhone(value) : "—";
}

/** Máscara progressiva de CEP para inputs. */
export function maskPostalCode(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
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

/** Datas registradas pelo sistema (created_at, updated_at…) no fuso de São Paulo. */
export function formatDateSaoPaulo(value: string | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });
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
