import { cn } from "@/lib/utils";

interface DashboardSectionProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/** Agrupa blocos do dashboard com hierarquia tipográfica clara. */
export function DashboardSection({
  title,
  description,
  action,
  className,
  children,
}: DashboardSectionProps) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex shrink-0 items-end justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <h2 className="text-[0.6875rem] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm text-foreground/80">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </section>
  );
}
