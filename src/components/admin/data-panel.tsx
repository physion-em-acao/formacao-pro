import { cn } from "@/lib/utils";

interface DataPanelProps extends React.ComponentProps<"div"> {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  /** Toolbar embutida (ex.: filtros) — evita card separado acima do painel. */
  toolbar?: React.ReactNode;
}

export function DataPanel({
  title,
  description,
  actions,
  toolbar,
  className,
  children,
  ...props
}: DataPanelProps) {
  return (
    <div
      data-slot="data-panel"
      className={cn(
        "flex w-full flex-col rounded-2xl border border-border-subtle bg-card shadow-panel",
        className,
      )}
      {...props}
    >
      {title || description || actions ? (
        <div className="flex flex-col gap-2 border-b border-border-subtle px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-sm font-medium text-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? <div className="flex shrink-0 gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {toolbar ? (
        <div className="border-b border-border-subtle px-3 py-3 sm:px-4">
          {toolbar}
        </div>
      ) : null}
      {children}
    </div>
  );
}
