export type EnrollmentEvolutionPeriod = "day" | "month" | "year";

export type EnrollmentEvolutionPoint = {
  key: string;
  label: string;
  total: number;
};

export type EnrollmentEvolutionSeries = Record<
  EnrollmentEvolutionPeriod,
  EnrollmentEvolutionPoint[]
>;
