import "server-only";

import {
  average,
  countBuckets,
  median,
  monthsBetween,
  permanenceBucket,
  recurrenceBucket,
  subscriptionEnd,
} from "../duration";
import { estimateNextDue } from "../payment-stats";
import { fetchPaymentStats } from "../sources/payments";
import {
  countByStatus,
  fetchEnrollmentRows,
  pickStudentColumns,
  toStudentRow,
} from "../sources/enrollments";
import { fetchSubscriptions, isCurrentSubscription } from "../sources/subscriptions";
import type { ReportDefinition } from "../types";

export const recurringStudentsReport: ReportDefinition = {
  id: "alunos-recorrentes",
  title: "Alunos recorrentes",
  description:
    "Assinantes da Eduzz: em qual recorrência cada um está (mensalidades pagas), há quantos meses assina e quando vence a próxima.",
  category: "recorrencia",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    ...pickStudentColumns("aluno", "email", "telefone", "status"),
    { key: "matricula", label: "Início", type: "date", width: 0.9 },
    { key: "recorrencia", label: "Mensalidades pagas", type: "number", width: 1 },
    { key: "meses", label: "Meses assinando", type: "decimal", width: 0.9 },
    { key: "proximo", label: "Próximo vencimento", type: "date", width: 1 },
  ],
  async load() {
    const subs = await fetchSubscriptions();
    const rows = subs.map(({ row }) => row);
    const current = subs.filter(isCurrentSubscription);

    return {
      rows: subs.map(({ row, payment, months }) => ({
        ...toStudentRow(row),
        recorrencia: payment.paidCount,
        meses: months,
        proximo: estimateNextDue(payment, row.status),
      })),
      summary: [
        { label: "Assinantes atuais", value: current.length, type: "number" },
        { label: "Em dia", value: countByStatus(rows, "active"), type: "number" },
        { label: "Em atraso", value: countByStatus(rows, "overdue"), type: "number" },
        {
          label: "Média de mensalidades pagas",
          value: average(current.map(({ payment }) => payment.paidCount)),
          type: "decimal",
        },
        { label: "Canceladas", value: countByStatus(rows, "cancelled"), type: "number" },
      ],
      breakdown: {
        title: "Assinantes atuais por recorrência",
        items: countBuckets(
          current.map(({ payment }) => recurrenceBucket(payment.paidCount)),
          "recurrence",
        ),
      },
    };
  },
};

export const permanenceReport: ReportDefinition = {
  id: "tempo-medio-permanencia",
  title: "Tempo médio de permanência",
  description:
    "Quanto tempo os alunos ficam: da matrícula até hoje (quem segue) ou até o cancelamento/expiração (quem saiu).",
  category: "alunos",
  permission: "records:view",
  usesPeriod: false,
  columns: [
    ...pickStudentColumns("aluno", "email", "status"),
    { key: "tipo", label: "Tipo", type: "text", width: 0.9 },
    { key: "matricula", label: "Início", type: "date", width: 0.9 },
    { key: "fim", label: "Saída", type: "date", width: 0.9 },
    { key: "meses", label: "Permanência (meses)", type: "decimal", width: 1.1 },
  ],
  async load() {
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    const rows = await fetchEnrollmentRows({
      statuses: ["active", "overdue", "cancelled", "expired", "completed"],
    });
    const payments = await fetchPaymentStats(
      rows.filter((row) => row.eduzz_contract_id).map((row) => row.id),
    );

    const measured = rows
      .map((row) => {
        const end = subscriptionEnd(row, payments.get(row.id)?.missedDueAt ?? null, now);
        return { row, end, months: monthsBetween(row.enrolled_at, end ?? nowIso) };
      })
      .sort((a, b) => b.months - a.months);

    const staying = measured.filter(({ end }) => end == null).map(({ months }) => months);
    const left = measured.filter(({ end }) => end != null).map(({ months }) => months);
    const all = measured.map(({ months }) => months);

    return {
      rows: measured.map(({ row, end, months }) => ({
        ...toStudentRow(row),
        tipo: row.eduzz_contract_id ? "Assinatura" : "Avulsa",
        fim: end,
        meses: months,
      })),
      summary: [
        { label: "Permanência média (meses)", value: average(all), type: "decimal" },
        { label: "Média de quem segue", value: average(staying), type: "decimal" },
        { label: "Média de quem saiu", value: average(left), type: "decimal" },
        { label: "Mediana (meses)", value: median(all), type: "decimal" },
        { label: "Alunos analisados", value: all.length, type: "number" },
      ],
      breakdown: {
        title: "Alunos por tempo de permanência",
        items: countBuckets(all.map(permanenceBucket), "permanence"),
      },
    };
  },
};
