export type EnrollmentEvolutionPeriod = "day" | "month" | "year";

export type EnrollmentEvolutionPoint = {
  key: string;
  label: string;
  /** Total de vendas pagas no bucket. */
  total: number;
  /** Primeira venda paga do aluno no curso. */
  newAdhesions: number;
  /** Pagamentos seguintes (renovação de assinatura). */
  renewals: number;
};

export type EnrollmentEvolutionSeries = Record<
  EnrollmentEvolutionPeriod,
  EnrollmentEvolutionPoint[]
>;
