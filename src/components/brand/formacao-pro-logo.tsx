import Link from "next/link";

import { cn } from "@/lib/utils";

interface FormacaoProLogoProps {
  className?: string;
  href?: string | null;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

function BoltMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border border-border-gold/35 bg-[#0a0a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_24px_rgba(0,0,0,0.35)]",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="size-[58%] text-primary"
      >
        <path
          d="M13.2 2.5 5.8 13.1h5.2L9.9 21.5l8.2-12.4h-5.1L13.2 2.5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

const MARK_SIZE = {
  sm: "size-8",
  md: "size-9",
  lg: "size-11",
  xl: "size-14",
} as const;

const WORDMARK_CLASS = {
  sm: "text-[0.95rem] leading-none",
  md: "text-[1.05rem] leading-none",
  lg: "text-xl leading-none",
  xl: "text-[1.75rem] leading-none",
} as const;

const LOGO_GAP = {
  sm: "gap-2.5",
  md: "gap-2.5",
  lg: "gap-3",
  xl: "gap-3.5",
} as const;

export function FormacaoProLogo({
  className,
  href = "/admin",
  showWordmark = true,
  size = "md",
}: FormacaoProLogoProps) {
  const markSize = MARK_SIZE[size];
  const wordmarkClass = WORDMARK_CLASS[size];
  const gapClass = LOGO_GAP[size];

  const content = (
    <>
      <BoltMark className={markSize} />
      {showWordmark ? (
        <span
          className={cn(
            "font-semibold tracking-tight text-foreground",
            wordmarkClass,
          )}
        >
          Formação{" "}
          <span className="font-bold tracking-[0.04em] text-primary">PRO</span>
        </span>
      ) : (
        <span className="sr-only">Formação PRO</span>
      )}
    </>
  );

  const classes = cn(
    "inline-flex items-center text-foreground no-underline hover:text-foreground",
    gapClass,
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes} aria-label="Formação PRO">
        {content}
      </Link>
    );
  }

  return (
    <div className={classes} role="img" aria-label="Formação PRO">
      {content}
    </div>
  );
}
