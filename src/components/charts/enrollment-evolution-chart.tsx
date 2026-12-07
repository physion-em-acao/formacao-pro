"use client";

import { TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ListEmptyState } from "@/components/admin/list-empty-state";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import type {
  EnrollmentEvolutionPeriod,
  EnrollmentEvolutionSeries,
} from "@/lib/records/enrollments/evolution-types";
import { cn } from "@/lib/utils";

type EvolutionTypeFilter = "all" | "new" | "renewal";

const PERIOD_OPTIONS: Array<{
  value: EnrollmentEvolutionPeriod;
  label: string;
  description: string;
}> = [
  { value: "day", label: "Diário", description: "Últimos 30 dias" },
  { value: "month", label: "Mensal", description: "Últimos 12 meses" },
  { value: "year", label: "Anual", description: "Últimos 5 anos" },
];

const TYPE_OPTIONS: Array<{
  value: EvolutionTypeFilter;
  label: string;
}> = [
  { value: "all", label: "Todos" },
  { value: "new", label: "Nova adesão" },
  { value: "renewal", label: "Renovação" },
];

const SERIES_META = {
  newAdhesions: {
    label: "Nova adesão",
    color: "var(--success)",
    fillId: "enrollmentEvolutionNewFill",
  },
  renewals: {
    label: "Renovação",
    color: "var(--info)",
    fillId: "enrollmentEvolutionRenewalFill",
  },
} as const;

interface EnrollmentEvolutionChartProps {
  series: EnrollmentEvolutionSeries;
}

function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  selectedClassName,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  selectedClassName: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex w-full rounded-2xl border border-border-subtle bg-surface p-1 sm:w-auto"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 rounded-xl px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:flex-none",
              selected
                ? selectedClassName
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function EnrollmentEvolutionChart({
  series,
}: EnrollmentEvolutionChartProps) {
  const [period, setPeriod] = useState<EnrollmentEvolutionPeriod>("day");
  const [typeFilter, setTypeFilter] = useState<EvolutionTypeFilter>("all");
  const active = PERIOD_OPTIONS.find((option) => option.value === period)!;
  const source = series[period];

  const showNew = typeFilter === "all" || typeFilter === "new";
  const showRenewals = typeFilter === "all" || typeFilter === "renewal";

  const data = useMemo(
    () =>
      source.map((point) => {
        const newAdhesions = showNew ? point.newAdhesions : 0;
        const renewals = showRenewals ? point.renewals : 0;
        return {
          ...point,
          newAdhesions,
          renewals,
          total: newAdhesions + renewals,
        };
      }),
    [source, showNew, showRenewals],
  );

  const totals = useMemo(() => {
    return data.reduce(
      (acc, point) => {
        acc.total += point.total;
        acc.newAdhesions += point.newAdhesions;
        acc.renewals += point.renewals;
        return acc;
      },
      { total: 0, newAdhesions: 0, renewals: 0 },
    );
  }, [data]);

  const summaryText = useMemo(() => {
    if (totals.total <= 0) return "";
    if (typeFilter === "new") return ` · ${totals.newAdhesions} novas adesões`;
    if (typeFilter === "renewal") return ` · ${totals.renewals} renovações`;
    return ` · ${totals.total} no período (${totals.newAdhesions} novas · ${totals.renewals} renovações)`;
  }, [totals, typeFilter]);

  const emptyMessage =
    typeFilter === "new"
      ? "Não há novas adesões no intervalo selecionado."
      : typeFilter === "renewal"
        ? "Não há renovações no intervalo selecionado."
        : "Ainda não há vendas pagas sincronizadas para o intervalo selecionado.";

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success-foreground">
            <TrendingUp
              size={ICON_SIZE.md}
              strokeWidth={ICON_STROKE}
              absoluteStrokeWidth
            />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-semibold text-foreground">
              Evolução de vendas
            </h3>
            <p className="text-sm text-muted-foreground">
              {active.description}
              {summaryText}
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:items-end lg:w-auto">
          <SegmentedControl
            label="Período do gráfico"
            options={PERIOD_OPTIONS}
            value={period}
            onChange={setPeriod}
            selectedClassName="bg-success/20 text-success-foreground"
          />
          <SegmentedControl
            label="Tipo de venda"
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={setTypeFilter}
            selectedClassName="bg-info/20 text-info-foreground"
          />
        </div>
      </div>

      {data.every((point) => point.total === 0) ? (
        <ListEmptyState
          icon={TrendingUp}
          title="Sem evolução neste período"
          message={emptyMessage}
          action={{ href: "/admin/matriculas", label: "Ver matrículas" }}
        />
      ) : (
        <div className="h-72 w-full sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 12, right: 8, left: -8, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id={SERIES_META.newAdhesions.fillId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={SERIES_META.newAdhesions.color}
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="100%"
                    stopColor={SERIES_META.newAdhesions.color}
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient
                  id={SERIES_META.renewals.fillId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={SERIES_META.renewals.color}
                    stopOpacity={0.4}
                  />
                  <stop
                    offset="100%"
                    stopColor={SERIES_META.renewals.color}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border-subtle)"
                strokeDasharray="4 6"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                minTickGap={period === "day" ? 28 : 12}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={36}
              />
              <Tooltip
                cursor={{
                  stroke: "var(--success)",
                  strokeWidth: 1,
                  strokeDasharray: "4 4",
                }}
                contentStyle={{
                  background: "var(--surface-elevated)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 12,
                  color: "var(--text-primary)",
                  fontSize: 12,
                  boxShadow: "var(--shadow-tooltip)",
                }}
                labelFormatter={(_, payload) => {
                  const point = payload?.[0]?.payload as
                    | {
                        key?: string;
                        label?: string;
                        total?: number;
                      }
                    | undefined;
                  const base = point?.key ?? point?.label ?? "";
                  return point?.total != null
                    ? `${base} · ${point.total} venda(s)`
                    : base;
                }}
                formatter={(value, name) => {
                  const key = String(name) as keyof typeof SERIES_META;
                  const label = SERIES_META[key]?.label ?? String(name);
                  return [`${value}`, label];
                }}
              />
              {typeFilter === "all" ? (
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 12,
                    color: "var(--text-secondary)",
                    paddingBottom: 8,
                  }}
                  formatter={(value) => {
                    const key = String(value) as keyof typeof SERIES_META;
                    return SERIES_META[key]?.label ?? String(value);
                  }}
                />
              ) : null}
              {showNew ? (
                <Area
                  type="monotone"
                  dataKey="newAdhesions"
                  name="newAdhesions"
                  stackId="sales"
                  stroke={SERIES_META.newAdhesions.color}
                  strokeWidth={ICON_STROKE + 0.5}
                  fill={`url(#${SERIES_META.newAdhesions.fillId})`}
                  dot={{
                    r: 3,
                    fill: SERIES_META.newAdhesions.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 5,
                    fill: SERIES_META.newAdhesions.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                />
              ) : null}
              {showRenewals ? (
                <Area
                  type="monotone"
                  dataKey="renewals"
                  name="renewals"
                  stackId="sales"
                  stroke={SERIES_META.renewals.color}
                  strokeWidth={ICON_STROKE + 0.5}
                  fill={`url(#${SERIES_META.renewals.fillId})`}
                  dot={{
                    r: 3,
                    fill: SERIES_META.renewals.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 5,
                    fill: SERIES_META.renewals.color,
                    stroke: "var(--card)",
                    strokeWidth: 2,
                  }}
                />
              ) : null}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
