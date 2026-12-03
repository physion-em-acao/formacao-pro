"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export interface ActivitySlice {
  name: string;
  value: number;
  color: string;
}

interface ActivityDonutChartProps {
  data: ActivitySlice[];
  centerLabel?: string;
  centerValue?: string | number;
}

export function ActivityDonutChart({
  data,
  centerLabel = "Total",
  centerValue,
}: ActivityDonutChartProps) {
  const filtered = data.filter((item) => item.value > 0);
  const total =
    centerValue ?? filtered.reduce((sum, item) => sum + item.value, 0);

  if (filtered.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Sem dados para exibir o gráfico.
      </p>
    );
  }

  return (
    <div className="relative mx-auto h-full min-h-[14rem] w-full max-w-sm">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={filtered}
            dataKey="value"
            nameKey="name"
            innerRadius="68%"
            outerRadius="88%"
            paddingAngle={3}
            stroke="none"
          >
            {filtered.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "var(--surface-elevated)",
              border: "1px solid var(--border-default)",
              borderRadius: 12,
              color: "var(--text-primary)",
              fontSize: 12,
              boxShadow: "0 12px 32px rgba(0,0,0,0.4)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[11px] tracking-wide text-muted-foreground uppercase">
          {centerLabel}
        </p>
        <p className="text-2xl font-semibold text-foreground">{total}</p>
      </div>
    </div>
  );
}
