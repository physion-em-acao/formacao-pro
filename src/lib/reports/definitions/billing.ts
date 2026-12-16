import "server-only";

import { average } from "../duration";
import { daysUntil, estimateNextDue } from "../payment-stats";
import { pickStudentColumns, toStudentRow } from "../sources/enrollments";
import { fetchSubscriptions, isCurrentSubscription, type Subscription } from "../sources/subscriptions";
import type { ReportDefinition } from "../types";

const DUE_WINDOWS = [
  { label: "Vencido", maxDays: -1 },
  { label: "Até 7 dias", maxDays: 7 },
  { label: "8 a 15 dias", maxDays: 15 },
  { label: "16 a 30 dias", maxDays: 30 },
];

const dueWindow = (days: number) => DUE_WINDOWS.find((window) => days <= window.maxDays)?.label;

const SITUATION_ORDER = ["Em aberto", "Saiu sem pagar", "Recuperada"] as const;
type Situation = (typeof SITUATION_ORDER)[number];

/** Vencida sem pagamento: em aberto se ainda assina; perdida se a assinatura acabou. */
function delinquencySituation(sub: Subscription): Situation {
  if (!sub.payment.missedDueAt) return "Recuperada";
  return isCurrentSubscription(sub) ? "Em aberto" : "Saiu sem pagar";
}

export const upcomingDuesReport: ReportDefinition = {
  id: "proximos-vencimentos",
  title: "Próximos vencimentos",
  description:
    "Assinantes com mensalidade vencida ou vencendo nos próximos 30 dias, para cobrança preventiva.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    ...pickStudentColumns("aluno", "email", "telefone", "status"),
    { key: "parcela", label: "Mensalidade nº", type: "number", width: 0.9 },
    { key: "vencimento", label: "Vencimento", type: "date", width: 0.9 },
    { key: "dias", label: "Dias para vencer", type: "number", width: 0.9 },
    { key: "janela", label: "Prazo", type: "text", width: 1 },
  ],
  async load() {
    const now = Date.now();
    const dues = (await fetchSubscriptions())
      .filter(isCurrentSubscription)
      .map((sub) => ({ sub, due: estimateNextDue(sub.payment, sub.row.status) }))
      .filter((item): item is typeof item & { due: string } => item.due != null)
      .map((item) => ({ ...item, days: daysUntil(item.due, now) }))
      .map((item) => ({ ...item, window: dueWindow(item.days) }))
      .filter((item) => item.window != null)
      .sort((a, b) => a.days - b.days);

    const countWindow = (label: string) => dues.filter((item) => item.window === label).length;

    return {
      rows: dues.map(({ sub, due, days, window }) => ({
        ...toStudentRow(sub.row),
        parcela: sub.payment.paidCount + 1,
        vencimento: due,
        dias: days,
        janela: window!,
      })),
      summary: [
        ...DUE_WINDOWS.map((window) => ({
          label: window.label,
          value: countWindow(window.label),
          type: "number" as const,
        })),
        { label: "Total na lista", value: dues.length, type: "number" },
      ],
    };
  },
};

export const delinquencyReport: ReportDefinition = {
  id: "inadimplencia",
  title: "Inadimplência e recuperação",
  description:
    "Mensalidades pagas com atraso (mais de 1 dia após o vencimento), assinantes com mensalidade vencida e quanto do atraso foi recuperado.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    ...pickStudentColumns("aluno", "email", "telefone", "status"),
    { key: "atrasos", label: "Pagas com atraso", type: "number", width: 0.9 },
    { key: "atrasoMedio", label: "Atraso médio (dias)", type: "decimal", width: 0.9 },
    { key: "vencidaDesde", label: "Fatura vencida desde", type: "date", width: 1 },
    { key: "diasAberto", label: "Dias em aberto", type: "number", width: 0.8 },
    { key: "situacao", label: "Situação", type: "text", width: 1 },
  ],
  async load() {
    const now = Date.now();
    const affected = (await fetchSubscriptions())
      .filter(({ payment }) => payment.lateDays.length || payment.missedDueAt)
      .map((sub) => ({ ...sub, situation: delinquencySituation(sub) }))
      .sort((a, b) => SITUATION_ORDER.indexOf(a.situation) - SITUATION_ORDER.indexOf(b.situation));

    const lateDays = affected.flatMap(({ payment }) => payment.lateDays);
    const count = (situation: Situation) => affected.filter((sub) => sub.situation === situation).length;
    const open = count("Em aberto");
    const lost = count("Saiu sem pagar");
    const recoverable = lateDays.length + open + lost;

    return {
      rows: affected.map(({ row, payment, situation }) => ({
        ...toStudentRow(row),
        atrasos: payment.lateDays.length,
        atrasoMedio: payment.lateDays.length ? average(payment.lateDays) : null,
        vencidaDesde: payment.missedDueAt,
        diasAberto: situation === "Em aberto" ? -daysUntil(payment.missedDueAt!, now) : null,
        situacao: situation,
      })),
      summary: [
        { label: "Taxa de recuperação", value: recoverable ? lateDays.length / recoverable : 0, type: "percent" },
        { label: "Atraso médio (dias)", value: average(lateDays), type: "decimal" },
        { label: "Pagas com atraso", value: lateDays.length, type: "number" },
        { label: "Assinantes em aberto", value: open, type: "number" },
        { label: "Saíram sem pagar", value: lost, type: "number" },
      ],
    };
  },
};

export const lifetimeValueReport: ReportDefinition = {
  id: "ltv-assinantes",
  title: "LTV dos assinantes",
  description: "Quanto cada assinante já pagou no total (lifetime value), com ticket médio e tempo de assinatura.",
  category: "financeiro",
  permission: "sales:view",
  usesPeriod: false,
  columns: [
    ...pickStudentColumns("aluno", "email", "status"),
    { key: "matricula", label: "Início", type: "date", width: 0.9 },
    { key: "recorrencia", label: "Mensalidades pagas", type: "number", width: 1 },
    { key: "meses", label: "Meses assinando", type: "decimal", width: 0.9 },
    { key: "ticket", label: "Ticket médio", type: "money", width: 1 },
    { key: "total", label: "Total pago (LTV)", type: "money", width: 1.1 },
  ],
  async load() {
    const paying = (await fetchSubscriptions({ withAmounts: true }))
      .filter(({ payment }) => payment.paidCount > 0)
      .sort((a, b) => b.payment.paidCents - a.payment.paidCents);

    const revenue = paying.reduce((sum, { payment }) => sum + payment.paidCents, 0);
    const payments = paying.reduce((sum, { payment }) => sum + payment.paidCount, 0);
    const avgCents = (list: typeof paying) =>
      list.length ? Math.round(list.reduce((sum, { payment }) => sum + payment.paidCents, 0) / list.length) : 0;

    return {
      rows: paying.map(({ row, payment, months }) => ({
        ...toStudentRow(row),
        recorrencia: payment.paidCount,
        meses: months,
        ticket: Math.round(payment.paidCents / payment.paidCount),
        total: payment.paidCents,
      })),
      summary: [
        { label: "LTV médio", value: avgCents(paying), type: "money" },
        { label: "LTV médio de quem saiu", value: avgCents(paying.filter(({ end }) => end != null)), type: "money" },
        { label: "Receita de assinaturas", value: revenue, type: "money" },
        { label: "Ticket médio", value: payments ? Math.round(revenue / payments) : 0, type: "money" },
        { label: "Assinantes pagantes", value: paying.length, type: "number" },
      ],
      totals: { aluno: "Total", recorrencia: payments, total: revenue },
    };
  },
};
