import type { ReactNode } from "react";

import { AUTH_BRAND } from "@/components/auth/auth-brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  title: string;
  description?: string;
  children: ReactNode;
  brandHeadline?: string;
  brandSupport?: string;
  className?: string;
}

function AuthBrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "auth-hero-mark relative mx-auto flex items-center justify-center",
        compact ? "size-[4.5rem]" : "size-[6.25rem] xl:size-[7.25rem]",
      )}
    >
      <span className="auth-hero-aura" aria-hidden />
      <span
        aria-hidden
        className={cn(
          "relative z-10 flex items-center justify-center border border-border-gold/35 bg-mark shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_rgba(0,0,0,0.45)]",
          compact
            ? "size-14 rounded-md"
            : "size-[4.75rem] rounded-md xl:size-[5.5rem]",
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
    </div>
  );
}

function AuthBrandIdentity({
  compact = false,
  asHeading = false,
  headline,
  support,
}: {
  compact?: boolean;
  asHeading?: boolean;
  headline?: string;
  support?: string;
}) {
  const WordmarkTag = asHeading ? "h1" : "p";

  return (
    <div className="auth-fade-in flex w-full flex-col items-center text-center">
      <AuthBrandMark compact={compact} />
      <WordmarkTag
        className={cn(
          "font-heading leading-none font-semibold tracking-tight text-foreground",
          compact
            ? "mt-5 text-[1.45rem]"
            : "mt-8 text-[1.85rem] xl:text-[2.15rem]",
        )}
      >
        Formação{" "}
        <span className="font-bold tracking-[0.04em] text-primary">PRO</span>
      </WordmarkTag>
      <div
        className={cn(
          "h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent",
          compact ? "mt-4 w-12" : "mt-5 w-14",
        )}
        aria-hidden
      />
      {headline ? (
        <p
          className={cn(
            "auth-fade-up font-heading font-medium tracking-tight text-foreground/92",
            compact ? "mt-4 text-base" : "mt-5 text-lg xl:text-xl",
          )}
        >
          {headline}
        </p>
      ) : null}
      {support ? (
        <p
          className={cn(
            "auth-fade-up auth-fade-up-delay leading-relaxed text-muted-foreground",
            compact
              ? "mt-2 max-w-[20rem] text-sm"
              : "mt-3 max-w-[24rem] text-sm",
          )}
        >
          {support}
        </p>
      ) : null}
    </div>
  );
}

function AuthBrandPillars() {
  return (
    <ul className="auth-fade-up mt-10 grid w-full max-w-md gap-3 text-left">
      {AUTH_BRAND.pillars.map((pillar, index) => (
        <li
          key={pillar.title}
          className="rounded-2xl border border-border-subtle/80 bg-surface/40 px-4 py-3.5"
        >
          <p className="text-[0.6875rem] font-semibold tracking-[0.14em] text-primary uppercase">
            {String(index + 1).padStart(2, "0")} · {pillar.title}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {pillar.description}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function AuthShell({
  title,
  description,
  children,
  brandHeadline = AUTH_BRAND.headline,
  brandSupport = AUTH_BRAND.support,
  className,
}: AuthShellProps) {
  return (
    <main
      className={cn(
        "auth-shell relative isolate flex min-h-dvh flex-col lg:flex-row",
        className,
      )}
    >
      <div className="auth-shell-glow" aria-hidden />
      <div className="auth-shell-vignette" aria-hidden />
      <div className="auth-shell-sheen" aria-hidden />

      <section className="relative z-10 hidden overflow-hidden lg:flex lg:min-h-dvh lg:w-[48%] lg:flex-col lg:border-r lg:border-border-subtle/70 xl:w-[52%]">
        <div className="relative flex flex-1 flex-col items-center justify-center px-12 py-16 text-center xl:px-16">
          <div className="flex w-full max-w-md flex-col items-center">
            <AuthBrandIdentity
              asHeading
              headline={brandHeadline}
              support={brandSupport}
            />
            <AuthBrandPillars />
          </div>
        </div>

        <div className="relative space-y-3 px-12 pb-10 text-center xl:px-16">
          <a
            href={AUTH_BRAND.siteUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex text-xs font-medium text-primary transition-colors hover:text-primary-hover"
          >
            Conhecer a Formação PRO
          </a>
          <p className="text-[0.7rem] tracking-[0.16em] text-foreground-tertiary uppercase">
            {AUTH_BRAND.footer}
          </p>
        </div>
      </section>

      <section className="relative z-10 flex flex-1 items-start justify-center px-6 py-8 sm:px-10 sm:py-12 lg:items-center lg:px-12 xl:px-16">
        <div className="auth-fade-up auth-fade-up-delay w-full max-w-[22.5rem]">
          <div className="mb-8 lg:hidden">
            <AuthBrandIdentity
              compact
              asHeading
              headline={brandHeadline}
              support={brandSupport}
            />
          </div>
          <header className="mb-7 flex flex-col gap-2">
            <h2 className="font-heading text-2xl leading-snug font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            {description ? (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </header>
          {children}
          <div className="mt-6">
            <ThemeToggle className="w-full" />
          </div>
          <p className="mt-8 text-center text-xs text-muted-foreground lg:hidden">
            <a
              href={AUTH_BRAND.siteUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-primary transition-colors hover:text-primary-hover"
            >
              Conhecer a Formação PRO
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
