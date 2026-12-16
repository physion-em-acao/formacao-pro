import "server-only";

import { average, countBuckets, recurrenceBucket } from "../duration";
import { monthKeyOf, parseReportPeriod } from "../period";
import { monthlyChurn, overallRenewalRate, renewalSteps } from "../recurrence";
import { pickStudentColumns, toStudentRow } from "../sources/enrollments";
import { fetchSubscriptions, isCurrentSubscription, type Subscription } from "../sources/subscriptions";
import type { ReportDefinition, ReportRow } from "../types";

const byPaidCount = (subs: Subscription[]) => ({
  items: countBuckets(
    subs.map(({ payment }) => recurrenceBucket(payment.paidCount)),
    "recurrence",
  ),
});

export const renewalReport: ReportDefinition = {
  id: "taxa-renovacao",
  title: "Taxa de renovação",
  description:
    "De quem pagou a 1ª mensalidade, quantos % pagaram a 2ª; da 2ª, quantos pagaram a 3ª, e assim por diante.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    { key: "etapa", label: "Etapa", type: "text", width: 1.2 },
    { key: "chegaram", label: "Chegaram", type: "number" },
    { key: "renovaram", label: "Renovaram", type: "number" },
    { key: "naoRenovaram", label: "Não renovaram", type: "number" },
    { key: "aguardando", label: "Aguardando vencimento", type: "number", width: 1.2 },
    { key: "taxa", label: "Taxa de renovação", type: "percent", width: 1.1 },
  ],
  async load() {
    const subs = await fetchSubscriptions();
    const steps = renewalSteps(
      subs.map(({ row, payment }) => ({ paidCount: payment.paidCount, status: row.status })),
    );

    return {
      rows: steps.map((step) => ({
        etapa: `${step.step}ª → ${step.step + 1}ª`,
        chegaram: step.reached,
        renovaram: step.renewed,
        naoRenovaram: step.lost,
        aguardando: step.waiting,
        taxa: step.rate,
      })),
      summary: [
        { label: "Renovação 1ª → 2ª", value: steps[0]?.rate ?? 0, type: "percent" },
        { label: "Renovação geral", value: overallRenewalRate(steps) ?? 0, type: "percent" },
        { label: "Assinaturas analisadas", value: subs.length, type: "number" },
        {
          label: "Aguardando vencimento",
          value: steps.reduce((sum, step) => sum + step.waiting, 0),
          type: "number",
        },
      ],
      breakdown: { title: "Todas as assinaturas por mensalidades pagas", ...byPaidCount(subs) },
    };
  },
};

export const churnReport: ReportDefinition = {
  id: "churn-mensal",
  title: "Churn mensal",
  description:
    "Assinantes que saíram no mês (cancelamento ou expiração) em relação aos que estavam ativos no início do mês.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: true,
  columns: [
    ...pickStudentColumns("aluno", "email", "telefone", "status"),
    { key: "matricula", label: "Início", type: "date", width: 0.9 },
    { key: "fim", label: "Saída", type: "date", width: 0.9 },
    { key: "recorrencia", label: "Mensalidades pagas", type: "number", width: 1 },
    { key: "meses", label: "Meses assinando", type: "decimal", width: 0.9 },
  ],
  async load(period) {
    const subs = await fetchSubscriptions();
    const churn = monthlyChurn(
      subs.map(({ row, end }) => ({ start: row.enrolled_at, end })),
      period.startIso,
      period.endIso,
    );
    const from = Date.parse(period.startIso);
    const to = Date.parse(period.endIso);
    const leavers = subs
      .filter(({ end }) => end != null && Date.parse(end) >= from && Date.parse(end) < to)
      .sort((a, b) => Date.parse(b.end!) - Date.parse(a.end!));

    return {
      rows: leavers.map(({ row, payment, end, months }) => ({
        ...toStudentRow(row),
        fim: end,
        recorrencia: payment.paidCount,
        meses: months,
      })),
      summary: [
        { label: "Churn do mês", value: churn.rate, type: "percent" },
        { label: "Assinantes no início", value: churn.atStart, type: "number" },
        { label: "Novos no mês", value: churn.joined, type: "number" },
        { label: "Saídas no mês", value: churn.left, type: "number" },
        { label: "Assinantes no fim", value: churn.atEnd, type: "number" },
      ],
      breakdown: leavers.length
        ? { title: "Saídas por mensalidades pagas", ...byPaidCount(leavers) }
        : undefined,
    };
  },
};

export const cohortsReport: ReportDefinition = {
  id: "coortes-entrada",
  title: "Coortes por mês de entrada",
  description: "Para cada mês de entrada, quantos assinantes ainda estão ativos hoje e quanto tempo ficaram.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    { key: "mes", label: "Mês de entrada", type: "text", width: 1.4 },
    { key: "entraram", label: "Entraram", type: "number" },
    { key: "ativos", label: "Ativos hoje", type: "number" },
    { key: "sairam", label: "Saíram", type: "number" },
    { key: "retencao", label: "Retenção", type: "percent" },
    { key: "mensalidades", label: "Média de mensalidades", type: "decimal", width: 1.1 },
    { key: "meses", label: "Permanência média (meses)", type: "decimal", width: 1.2 },
  ],
  async load() {
    const subs = await fetchSubscriptions();
    const cohorts = new Map<string, Subscription[]>();
    for (const sub of subs) {
      const key = monthKeyOf(new Date(sub.row.enrolled_at));
      cohorts.set(key, [...(cohorts.get(key) ?? []), sub]);
    }

    const rows: ReportRow[] = [...cohorts.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([key, members]) => {
        const active = members.filter(isCurrentSubscription).length;
        return {
          mes: parseReportPeriod(key).label,
          entraram: members.length,
          ativos: active,
          sairam: members.filter(({ end }) => end != null).length,
          retencao: active / members.length,
          mensalidades: average(members.map(({ payment }) => payment.paidCount)),
          meses: average(members.map(({ months }) => months)),
        };
      });
    const active = subs.filter(isCurrentSubscription).length;
    const retention = subs.length ? active / subs.length : 0;

    return {
      rows,
      summary: [
        { label: "Retenção geral", value: retention, type: "percent" },
        { label: "Assinantes analisados", value: subs.length, type: "number" },
        { label: "Ativos hoje", value: active, type: "number" },
        { label: "Coortes", value: rows.length, type: "number" },
      ],
      totals: {
        mes: "Total",
        entraram: subs.length,
        ativos: active,
        sairam: subs.filter(({ end }) => end != null).length,
        retencao: retention,
      },
    };
  },
};
