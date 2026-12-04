"use client";

import { PieChart as PieChartIcon } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { ListEmptyState } from "@/components/admin/list-empty-state";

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
      <ListEmptyState
        icon={PieChartIcon}
        title="Sem dados no gráfico"
        message="Ainda não há matrículas suficientes para montar o mix de status."
        action={{ href: "/admin/matriculas", label: "Ver matrículas" }}
      />
    );
  }

  return (
    <div className="relative mx-auto h-64 w-full max-w-sm">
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
              boxShadow: "var(--shadow-tooltip)",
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
