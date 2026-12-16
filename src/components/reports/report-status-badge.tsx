import { Badge } from "@/components/ui/badge";

type Tone = "success" | "warning" | "destructive" | "info" | "neutral";

/** Rótulos vindos de ENROLLMENT_STATUS_LABELS e dos status de venda do financeiro. */
const TONE_BY_LABEL: Record<string, Tone> = {
  Ativa: "success",
  Pago: "success",
  "Em atraso": "warning",
  Pendente: "info",
  Agendado: "info",
  Cancelada: "destructive",
  "Cancelado/reembolsado": "destructive",
  Expirada: "neutral",
  Expirado: "neutral",
  Concluída: "neutral",
};

export function ReportStatusBadge({ label }: { label: string }) {
  return <Badge variant={TONE_BY_LABEL[label] ?? "neutral"}>{label}</Badge>;
}
