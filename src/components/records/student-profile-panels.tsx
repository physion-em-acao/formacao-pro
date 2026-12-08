import {
  CalendarClock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  Receipt,
} from "lucide-react";
import Link from "next/link";

import { DataPanel } from "@/components/admin/data-panel";
import { ListEmptyState } from "@/components/admin/list-empty-state";
import { Badge } from "@/components/ui/badge";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { ENROLLMENT_STATUS_LABELS } from "@/lib/records/enrollments/schemas";
import {
  formatCpf,
  formatDatePtBr,
  formatMoneyCents,
  formatStudentAddress,
} from "@/lib/records/students/format";
import type { StudentProfile } from "@/lib/records/students/queries";
import { STUDENT_STATUS_LABELS } from "@/lib/records/students/schemas";
import { cn } from "@/lib/utils";

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  paid: "Pago",
  pending: "Pendente",
  cancelled: "Cancelado",
  canceled: "Cancelado",
  refunded: "Reembolsado",
  expired: "Expirado",
  scheduled: "Agendado",
  waiting_payment: "Aguardando",
  open: "Aberto",
};

function enrollmentBadgeVariant(status: string) {
  if (status === "active") return "success" as const;
  if (status === "pending") return "warning" as const;
  if (status === "cancelled" || status === "expired") return "neutral" as const;
  return "secondary" as const;
}

function paymentBadgeVariant(status: string) {
  if (status === "paid") return "success" as const;
  if (status === "waiting_payment" || status === "open" || status === "pending") {
    return "warning" as const;
  }
  if (status === "canceled" || status === "cancelled" || status === "refunded" || status === "expired") {
    return "neutral" as const;
  }
  return "secondary" as const;
}

function ContactItem({
  icon: Icon,
  children,
}: {
  icon: typeof Mail;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5 text-sm text-foreground">
      <Icon
        size={ICON_SIZE.sm}
        strokeWidth={ICON_STROKE}
        className="mt-0.5 shrink-0 text-muted-foreground"
        absoluteStrokeWidth
      />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function InvoiceDate({
  label,
  value,
  emphasize = false,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 tabular-nums tracking-tight text-foreground",
          emphasize ? "text-base font-semibold" : "text-sm font-medium",
        )}
      >
        {value}
      </p>
    </div>
  );
}

/** Identidade + contato do aluno — um bloco, sem repetir em cards. */
export function StudentIdentityHeader({ profile }: { profile: StudentProfile }) {
  const { student } = profile;
  const address = formatStudentAddress(student);
  const activeEnrollment = profile.enrollments.find((row) => row.status === "active");

  return (
    <section className="mb-6 rounded-2xl border border-border-subtle bg-card/80 px-4 py-4 shadow-panel sm:px-5 sm:py-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={student.status === "active" ? "success" : "neutral"}
        >
          {STUDENT_STATUS_LABELS[student.status]}
        </Badge>
        {activeEnrollment ? (
          <Badge variant="info">
            {activeEnrollment.course?.name ?? "Matrícula ativa"}
          </Badge>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <ContactItem icon={Mail}>{student.email}</ContactItem>
        <ContactItem icon={Phone}>{student.phone?.trim() || "—"}</ContactItem>
        <ContactItem icon={CreditCard}>{formatCpf(student.cpf)}</ContactItem>
      </div>
      <div className="mt-3 border-t border-border-subtle/70 pt-3">
        <ContactItem icon={MapPin}>
          {address ?? "Endereço não informado"}
        </ContactItem>
      </div>
    </section>
  );
}

/** Faixa leve com as 4 datas da última fatura — uma composição, não 4 cards. */
export function StudentLatestInvoiceStrip({
  profile,
}: {
  profile: StudentProfile;
}) {
  const latest = profile.payments.find(
    (row) => row.status === "paid" && row.paid_at,
  );

  return (
    <section className="mb-6">
      <div className="mb-2.5 flex items-center gap-2">
        <Receipt
          size={ICON_SIZE.sm}
          strokeWidth={ICON_STROKE}
          className="text-muted-foreground"
          absoluteStrokeWidth
        />
        <div>
          <h2 className="text-sm font-medium text-foreground">Última fatura</h2>
          <p className="text-xs text-muted-foreground">
            {latest
              ? `${latest.course?.name ?? "Eduzz"} · #${latest.eduzz_sale_id}`
              : "Nenhuma fatura paga encontrada"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-border-subtle/80 bg-surface-elevated/40 px-4 py-4 sm:px-5">
        <div className="grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-4 md:gap-6">
          <InvoiceDate
            label="Criação"
            value={formatDatePtBr(profile.latestSaleCreatedAt)}
          />
          <InvoiceDate
            label="Pagamento"
            value={formatDatePtBr(profile.latestPaidAt)}
            emphasize
          />
          <InvoiceDate
            label="Crédito"
            value={formatDatePtBr(profile.latestCreditedAt)}
          />
          <InvoiceDate
            label="Vencimento"
            value={formatDatePtBr(profile.latestDueAt)}
          />
        </div>
      </div>
    </section>
  );
}

export function StudentEnrollmentsPanel({
  profile,
}: {
  profile: StudentProfile;
}) {
  const { enrollments } = profile;

  return (
    <section className="mb-0">
      <DataPanel
        title="Matrículas"
        description="Acesso aos cursos — independente das datas da fatura."
      >
        {enrollments.length === 0 ? (
          <div className="px-4 py-5">
            <ListEmptyState
              title="Nenhuma matrícula"
              message="Este aluno ainda não possui matrícula vinculada."
              compact
            />
          </div>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {enrollments.map((enrollment) => (
              <li key={enrollment.id}>
                <Link
                  href={`/admin/matriculas/${enrollment.id}`}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-surface-elevated/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {enrollment.course?.name ?? "Curso"}
                      </p>
                      <Badge variant={enrollmentBadgeVariant(enrollment.status)}>
                        {ENROLLMENT_STATUS_LABELS[enrollment.status]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Desde {formatDatePtBr(enrollment.enrolled_at)}
                      {enrollment.expires_at
                        ? ` · acesso até ${formatDatePtBr(enrollment.expires_at)}`
                        : " · sem data de expiração"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-primary">
                    Abrir
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DataPanel>
    </section>
  );
}

export function StudentPaymentsPanel({
  profile,
}: {
  profile: StudentProfile;
}) {
  if (!profile.paymentsAvailable) {
    return (
      <section className="mb-0">
        <DataPanel
          title="Pagamentos"
          description="Disponível apenas para owner e admin."
        >
          <div className="px-4 py-5">
            <ListEmptyState
              title="Sem permissão financeira"
              message="Seu perfil não tem acesso ao ledger de vendas Eduzz."
              compact
            />
          </div>
        </DataPanel>
      </section>
    );
  }

  const { payments } = profile;

  return (
    <section className="mb-0">
      <DataPanel
        title="Pagamentos"
        description="Histórico de faturas Eduzz, da mais recente para a mais antiga."
      >
        {payments.length === 0 ? (
          <div className="px-4 py-5">
            <ListEmptyState
              title="Nenhum pagamento"
              message="Ainda não há vendas registradas para este aluno."
              compact
            />
          </div>
        ) : (
          <ul className="divide-y divide-border-subtle">
            {payments.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {formatMoneyCents(payment.amount_cents, payment.currency)}
                    </p>
                    <Badge variant={paymentBadgeVariant(payment.status)}>
                      {PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/90">
                    {payment.course?.name ?? "Venda Eduzz"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Fatura #{payment.eduzz_sale_id}
                  </p>
                </div>

                <div className="shrink-0 space-y-1 sm:text-right">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-foreground sm:justify-end">
                    <CalendarClock
                      size={ICON_SIZE.xs}
                      strokeWidth={ICON_STROKE}
                      className="text-muted-foreground sm:hidden"
                      absoluteStrokeWidth
                    />
                    Pago em {formatDatePtBr(payment.paid_at)}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Criada {formatDatePtBr(payment.sale_created_at)}
                    <span className="mx-1.5 text-border">·</span>
                    Crédito {formatDatePtBr(payment.credit_at)}
                    <span className="mx-1.5 text-border">·</span>
                    Vence {formatDatePtBr(payment.due_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DataPanel>
    </section>
  );
}

/** Mantido para imports antigos — identidade + última fatura. */
export function StudentProfileSummary({ profile }: { profile: StudentProfile }) {
  return (
    <>
      <StudentIdentityHeader profile={profile} />
      <StudentLatestInvoiceStrip profile={profile} />
    </>
  );
}
