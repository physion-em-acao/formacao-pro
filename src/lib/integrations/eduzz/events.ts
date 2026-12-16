import type { EnrollmentStatus } from "@/types/database";

import type { EduzzEventFamily, EduzzMappedStatus } from "./types";

/** Eventos oficiais usados pela Formação Pro (docs Eduzz Developers). */
export const EDUZZ_HANDLED_EVENTS = [
  // Fatura (MyEduzz)
  "myeduzz.invoice_paid",
  "myeduzz.invoice_canceled",
  "myeduzz.invoice_refunded",
  "myeduzz.invoice_waiting_refund",
  "myeduzz.invoice_waiting_payment",
  "myeduzz.invoice_opened",
  "myeduzz.invoice_expired",
  "myeduzz.invoice_recovering",
  // Contratos / assinaturas
  "myeduzz.contract_created",
  "myeduzz.contract_updated",
  // Área de membros (Nutror)
  "nutror.enrollment_created",
  "nutror.inactive_student",
  "nutror.course_completed",
] as const;

export type EduzzHandledEvent = (typeof EDUZZ_HANDLED_EVENTS)[number];

export function isHandledEduzzEvent(eventName: string): eventName is EduzzHandledEvent {
  return (EDUZZ_HANDLED_EVENTS as readonly string[]).includes(eventName);
}

export function eventFamily(eventName: string): EduzzEventFamily {
  if (eventName.startsWith("myeduzz.invoice_")) return "invoice";
  if (eventName.startsWith("myeduzz.contract_")) return "contract";
  if (eventName.startsWith("nutror.")) return "members";
  return "unknown";
}

/** Status que encerram o acesso agora, sem cancelamento definitivo. */
export function revokesAccess(status: EnrollmentStatus): boolean {
  return status === "expired" || status === "overdue";
}

/**
 * Mapeia eventos/status oficiais para enrollment_status.
 * Atraso/suspensão de contrato usam `overdue`; fatura vencida usa `expired`.
 */
export function mapInvoiceEventToStatus(eventName: string): EduzzMappedStatus {
  switch (eventName) {
    case "myeduzz.invoice_paid":
      return "active";
    case "myeduzz.invoice_canceled":
    case "myeduzz.invoice_refunded":
      return "cancelled";
    case "myeduzz.invoice_waiting_refund":
      return "active";
    case "myeduzz.invoice_waiting_payment":
    case "myeduzz.invoice_opened":
    case "myeduzz.invoice_recovering":
      return "pending";
    case "myeduzz.invoice_expired":
      return "expired";
    default:
      return "ignored";
  }
}

export function mapContractToStatus(params: {
  eventName: string;
  contractStatus: string | null;
  reason: string | null;
}): EduzzMappedStatus {
  const status = (params.contractStatus ?? "").toLowerCase();
  const reason = (params.reason ?? "").toLowerCase();

  if (
    params.eventName === "myeduzz.contract_updated" &&
    (reason === "cancellation" || status === "canceled" || status === "cancelled")
  ) {
    return "cancelled";
  }

  if (
    reason === "suspension" ||
    status === "suspended" ||
    status === "late" ||
    status === "defaulter"
  ) {
    return "overdue";
  }

  if (status === "finished") return "completed";

  if (
    status === "uptodate" ||
    status === "free" ||
    status === "trial" ||
    reason === "reactivation"
  ) {
    return "active";
  }

  if (status === "awaitingpayment" || status === "awaiting_payment") {
    return "pending";
  }

  if (params.eventName === "myeduzz.contract_created") {
    if (!status || status === "uptodate" || status === "trial" || status === "free") {
      return "active";
    }
    return "pending";
  }

  return "ignored";
}

export function mapMembersEventToStatus(eventName: string): EduzzMappedStatus {
  switch (eventName) {
    case "nutror.enrollment_created":
      return "active";
    case "nutror.inactive_student":
      return "expired";
    case "nutror.course_completed":
      return "completed";
    default:
      return "ignored";
  }
}
