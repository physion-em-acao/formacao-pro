import Link from "next/link";

import { cn } from "@/lib/utils";

interface FormacaoProLogoProps {
  className?: string;
  href?: string | null;
  showWordmark?: boolean;
  size?: "sm" | "md";
}

function BoltMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[0.7rem] border border-border-subtle bg-[#0a0a0c] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]",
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

export function FormacaoProLogo({
  className,
  href = "/admin",
  showWordmark = true,
  size = "md",
}: FormacaoProLogoProps) {
  const markSize = size === "sm" ? "size-8" : "size-9";
  const wordmarkClass =
    size === "sm"
      ? "text-[0.95rem] leading-none"
      : "text-[1.05rem] leading-none";

  const content = (
    <>
      <BoltMark className={markSize} />
      {showWordmark ? (
        <span className={cn("font-semibold tracking-tight text-foreground", wordmarkClass)}>
          Formação{" "}
          <span className="font-bold tracking-[0.02em]">PRO</span>
        </span>
      ) : (
        <span className="sr-only">Formação PRO</span>
      )}
    </>
  );

  const classes = cn(
    "inline-flex items-center gap-2.5 text-foreground no-underline hover:text-foreground",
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
