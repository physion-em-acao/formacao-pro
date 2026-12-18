import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

type MetricTone = "default" | "success" | "warning" | "danger" | "info";

/** Lucide ou glifo de marca com a mesma API de tamanho. */
export type MetricIcon = ComponentType<
  Pick<LucideProps, "size" | "className" | "strokeWidth" | "absoluteStrokeWidth">
>;

interface MetricCardProps {
  label: string;
  value: string | number;
  /** Linha auxiliar sob o valor (ex.: quantidade do mês). */
  hint?: string;
  icon?: MetricIcon;
  href?: string;
  tone?: MetricTone;
  emphasis?: boolean;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  className?: string;
}

const TONE_ICON: Record<MetricTone, string> = {
  default: "bg-primary-soft text-primary",
  success: "bg-success-soft text-success-foreground",
  warning: "bg-warning-soft text-warning-foreground",
  danger: "bg-destructive-soft text-destructive",
  info: "bg-info-soft text-info-foreground",
};

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  tone = "default",
  emphasis = false,
  trend,
  className,
}: MetricCardProps) {
  const card = (
    <Card
      size="sm"
      className={cn(
        "h-full",
        emphasis ? "min-h-[8.25rem] border-border-gold/35 bg-card/90" : "min-h-[7rem]",
        href && "transition-colors hover:border-primary/40 hover:bg-card/80",
        !href && className,
      )}
    >
      <CardHeader className={cn("gap-3", emphasis && "gap-4")}>
        <div className="flex items-start justify-between gap-3">
          <CardDescription className="text-[0.6875rem] tracking-[0.08em] uppercase">
            {label}
          </CardDescription>
          {Icon ? (
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-xl sm:size-9",
                TONE_ICON[tone],
              )}
            >
              <Icon
                size={ICON_SIZE.md}
                strokeWidth={ICON_STROKE}
                absoluteStrokeWidth
              />
            </span>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <div className="flex items-end justify-between gap-2">
            <CardTitle
              className={cn(
                "leading-none font-semibold tracking-tight",
                emphasis
                  ? "text-2xl md:text-[1.85rem]"
                  : typeof value === "string" && value.length > 8
                    ? "text-xl md:text-2xl"
                    : "text-[1.65rem] md:text-[1.85rem]",
              )}
            >
              {value}
            </CardTitle>
            {trend ? (
              <Badge
                variant={
                  trend.direction === "up"
                    ? "success"
                    : trend.direction === "down"
                      ? "destructive"
                      : "neutral"
                }
                className="gap-1"
              >
                {trend.direction === "up" ? (
                  <TrendingUp size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} />
                ) : trend.direction === "down" ? (
                  <TrendingDown size={ICON_SIZE.xs} strokeWidth={ICON_STROKE} />
                ) : null}
                {trend.value}
              </Badge>
            ) : null}
          </div>
          {hint ? (
            <p className="text-xs text-muted-foreground tabular-nums">{hint}</p>
          ) : null}
        </div>
      </CardHeader>
    </Card>
  );

  if (!href) return card;

  return (
    <Link
      href={href}
      className={cn(
        "block h-full rounded-[inherit] outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
        className,
      )}
    >
      {card}
    </Link>
  );
}
