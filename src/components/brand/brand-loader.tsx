import { cn } from "@/lib/utils";

type BrandLoaderProps = {
  label?: string;
  className?: string;
  /** Tela cheia com fundo do app */
  fullScreen?: boolean;
  size?: "sm" | "md" | "lg";
};

const MARK = {
  sm: "size-11",
  md: "size-14",
  lg: "size-16",
} as const;

/**
 * Loading da marca: bolt com o traço dourado percorrendo a borda do marcador.
 */
export function BrandLoader({
  label = "Carregando…",
  className,
  fullScreen = false,
  size = "md",
}: BrandLoaderProps) {
  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div
        aria-hidden
        className={cn(
          "relative inline-flex items-center justify-center rounded-md bg-[#0a0a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_24px_rgba(0,0,0,0.35)]",
          MARK[size],
        )}
      >
        <svg
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden
        >
          {/* Borda base da logo */}
          <rect
            x="1.25"
            y="1.25"
            width="45.5"
            height="45.5"
            rx="6"
            stroke="currentColor"
            strokeWidth="1.25"
            className="text-primary/25"
          />
          {/* Traço dourado percorrendo a mesma borda */}
          <rect
            x="1.25"
            y="1.25"
            width="45.5"
            height="45.5"
            rx="6"
            pathLength="100"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="26 74"
            className="brand-loader-border text-primary"
          />
        </svg>

        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 size-[58%] text-primary"
        >
          <path
            d="M13.2 2.5 5.8 13.1h5.2L9.9 21.5l8.2-12.4h-5.1L13.2 2.5Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <p className="text-sm font-medium tracking-tight text-foreground">
          Formação{" "}
          <span className="font-bold tracking-[0.04em] text-primary">PRO</span>
        </p>
        <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </p>
      </div>
    </div>
  );

  if (!fullScreen) return content;

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-bg-primary px-6">
      {content}
    </div>
  );
}

export function BrandLoaderOverlay({
  label = "Carregando…",
}: {
  label?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <BrandLoader label={label} size="md" />
    </div>
  );
}
