"use client";

import { TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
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

const PERIOD_OPTIONS: Array<{
  value: EnrollmentEvolutionPeriod;
  label: string;
  description: string;
}> = [
  { value: "day", label: "Diário", description: "Últimos 30 dias" },
  { value: "month", label: "Mensal", description: "Últimos 12 meses" },
  { value: "year", label: "Anual", description: "Últimos 5 anos" },
];

interface EnrollmentEvolutionChartProps {
  series: EnrollmentEvolutionSeries;
}

export function EnrollmentEvolutionChart({
  series,
}: EnrollmentEvolutionChartProps) {
  const [period, setPeriod] = useState<EnrollmentEvolutionPeriod>("month");
  const active = PERIOD_OPTIONS.find((option) => option.value === period)!;
  const data = series[period];
  const total = useMemo(
    () => data.reduce((sum, point) => sum + point.total, 0),
    [data],
  );

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
              Evolução de matrículas
            </h3>
            <p className="text-sm text-muted-foreground">
              {active.description}
              {total > 0 ? ` · ${total} no período` : ""}
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Período do gráfico"
          className="inline-flex w-full rounded-2xl border border-border-subtle bg-surface p-1 sm:w-auto"
        >
          {PERIOD_OPTIONS.map((option) => {
            const selected = option.value === period;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setPeriod(option.value)}
                className={cn(
                  "flex-1 rounded-xl px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 sm:flex-none",
                  selected
                    ? "bg-success/20 text-success-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {data.every((point) => point.total === 0) ? (
        <ListEmptyState
          icon={TrendingUp}
          title="Sem evolução neste período"
          message="Ainda não há matrículas registradas para o intervalo selecionado."
          action={{ href: "/admin/matriculas/nova", label: "Nova matrícula" }}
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
                  id="enrollmentEvolutionFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="var(--success)"
                    stopOpacity={0.45}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--success)"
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
                    | { key?: string; label?: string }
                    | undefined;
                  return point?.key ?? point?.label ?? "";
                }}
                formatter={(value) => [`${value}`, "Matrículas"]}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="var(--success)"
                strokeWidth={ICON_STROKE + 0.5}
                fill="url(#enrollmentEvolutionFill)"
                dot={{
                  r: 3.5,
                  fill: "var(--success)",
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5,
                  fill: "var(--success)",
                  stroke: "var(--card)",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
