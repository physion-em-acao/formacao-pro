import type { EnrollmentStatus } from "@/types/database";

type RenewalInput = { paidCount: number; status: EnrollmentStatus };

export type RenewalStep = {
  /** Etapa k: quem pagou a k-ésima mensalidade pagou a (k+1)-ésima? */
  step: number;
  reached: number;
  /** Ativos que ainda não chegaram ao vencimento seguinte; ficam fora da taxa. */
  waiting: number;
  renewed: number;
  lost: number;
  /** renewed ÷ (renewed + lost); null sem ninguém elegível. */
  rate: number | null;
};

const ratio = (part: number, total: number) => (total ? part / total : null);

/** Funil de renovação 1ª→2ª, 2ª→3ª… até a maior recorrência observada. */
export function renewalSteps(subs: RenewalInput[]): RenewalStep[] {
  const maxPaid = Math.max(0, ...subs.map((sub) => sub.paidCount));
  const steps: RenewalStep[] = [];

  for (let step = 1; step <= maxPaid; step++) {
    const reached = subs.filter((sub) => sub.paidCount >= step);
    const renewed = reached.filter((sub) => sub.paidCount > step).length;
    const waiting = reached.filter((sub) => sub.paidCount === step && sub.status === "active").length;
    const lost = reached.length - renewed - waiting;
    steps.push({ step, reached: reached.length, waiting, renewed, lost, rate: ratio(renewed, renewed + lost) });
  }
  return steps;
}

export function overallRenewalRate(steps: RenewalStep[]): number | null {
  const renewed = steps.reduce((sum, step) => sum + step.renewed, 0);
  const lost = steps.reduce((sum, step) => sum + step.lost, 0);
  return ratio(renewed, renewed + lost);
}

type Lifetime = { start: string; end: string | null };

const activeAt = (sub: Lifetime, time: number) =>
  Date.parse(sub.start) < time && (sub.end == null || Date.parse(sub.end) >= time);

const within = (iso: string | null, from: number, to: number) =>
  iso != null && Date.parse(iso) >= from && Date.parse(iso) < to;

/** Movimento de assinantes no mês; churn = saídas ÷ assinantes no início. */
export function monthlyChurn(subs: Lifetime[], startIso: string, endIso: string, now = Date.now()) {
  const from = Date.parse(startIso);
  const to = Date.parse(endIso);
  const atStart = subs.filter((sub) => activeAt(sub, from)).length;
  const left = subs.filter((sub) => within(sub.end, from, to)).length;

  return {
    atStart,
    joined: subs.filter((sub) => within(sub.start, from, to)).length,
    left,
    atEnd: subs.filter((sub) => activeAt(sub, Math.min(to, now))).length,
    rate: atStart ? left / atStart : 0,
  };
}
