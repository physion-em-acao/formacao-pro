import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDatePtBr, formatMoneyCents } from "@/lib/records/students/format";
import type { StudentPaymentHistoryItem } from "@/lib/records/students/queries";
import { cn } from "@/lib/utils";

type PaymentTone = "success" | "warning" | "neutral";

const PAYMENT_STATUS: Record<string, { label: string; tone: PaymentTone }> = {
  paid: { label: "Pago", tone: "success" },
  pending: { label: "Pendente", tone: "warning" },
  waiting_payment: { label: "Aguardando", tone: "warning" },
  open: { label: "Aberto", tone: "warning" },
  scheduled: { label: "Agendado", tone: "warning" },
  cancelled: { label: "Cancelado", tone: "neutral" },
  canceled: { label: "Cancelado", tone: "neutral" },
  refunded: { label: "Reembolsado", tone: "neutral" },
  expired: { label: "Expirado", tone: "neutral" },
};

const DOT_TONE: Record<PaymentTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  neutral: "bg-muted-foreground/40",
};

function DateChip({ label, value }: { label: string; value: string | null }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface/60 px-2 py-1 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums text-foreground/90">{formatDatePtBr(value)}</span>
    </span>
  );
}

function PaymentItem({
  payment,
  isLatest,
  isLast,
}: {
  payment: StudentPaymentHistoryItem;
  isLatest: boolean;
  isLast: boolean;
}) {
  const status = PAYMENT_STATUS[payment.status] ?? {
    label: payment.status,
    tone: "neutral" as const,
  };

  return (
    <li className="relative grid grid-cols-[1rem_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0">
      {!isLast ? (
        <span
          aria-hidden
          className="absolute top-5 bottom-0 left-[0.4375rem] w-px bg-border-subtle"
        />
      ) : null}
      <span
        aria-hidden
        className={cn(
          "relative mt-1.5 size-3.5 rounded-full ring-4 ring-card",
          DOT_TONE[status.tone],
        )}
      />

      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold tabular-nums tracking-tight text-foreground">
              {formatMoneyCents(payment.amount_cents, payment.currency)}
            </p>
            <Badge variant={status.tone}>{status.label}</Badge>
            {isLatest ? <Badge variant="info">Mais recente</Badge> : null}
          </div>
          <p className="text-sm text-foreground tabular-nums">
            <span className="text-muted-foreground">Pago em </span>
            {formatDatePtBr(payment.paid_at)}
          </p>
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {payment.course?.name ?? "Venda Eduzz"} · Fatura #{payment.eduzz_sale_id}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <DateChip label="Criada" value={payment.sale_created_at} />
          <DateChip label="Crédito" value={payment.credit_at} />
          <DateChip label="Vencimento" value={payment.due_at} />
        </div>
      </div>
    </li>
  );
}

export function PaymentsPanel({
  payments,
  available,
}: {
  payments: StudentPaymentHistoryItem[];
  available: boolean;
}) {
  const latestPaidId = payments.find((row) => row.status === "paid" && row.paid_at)?.id;

  return (
    <DataPanel
      title="Histórico de pagamentos"
      description="Faturas Eduzz, da mais recente para a mais antiga."
    >
      {!available ? (
        <ListEmptyState
          compact
          title="Sem permissão financeira"
          message="Seu perfil não tem acesso ao histórico de vendas Eduzz."
        />
      ) : payments.length === 0 ? (
        <ListEmptyState
          compact
          title="Nenhum pagamento"
          message="Ainda não há vendas registradas para este aluno."
        />
      ) : (
        <ol className="px-4 py-5 sm:px-5">
          {payments.map((payment, index) => (
            <PaymentItem
              key={payment.id}
              payment={payment}
              isLatest={payment.id === latestPaidId}
              isLast={index === payments.length - 1}
            />
          ))}
        </ol>
      )}
    </DataPanel>
  );
}
