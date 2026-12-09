"use client";

import { LogOut, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  adminMobilePrimaryNav,
  getAdminMobileMoreItems,
  isNavItemActive,
} from "@/config/navigation";
import { signOut } from "@/lib/auth/actions";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

type AdminBottomNavProps = {
  allowedHrefs: string[];
};

export function AdminBottomNav({ allowedHrefs }: AdminBottomNavProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const allowed = new Set(allowedHrefs);

  const primaryItems = adminMobilePrimaryNav.filter((item) =>
    allowed.has(item.href),
  );
  const moreItems = getAdminMobileMoreItems(allowedHrefs);
  const moreActive = moreItems.some((item) =>
    isNavItemActive(pathname, item.href),
  );

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  return (
    <>
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-sidebar/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul
          className="grid h-16"
          style={{
            gridTemplateColumns: `repeat(${primaryItems.length + 1}, minmax(0, 1fr))`,
          }}
        >
          {primaryItems.map((item) => {
            const active = isNavItemActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href} className="min-w-0">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-full min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[0.625rem] font-medium transition-colors",
                    active
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon
                    size={ICON_SIZE.lg}
                    strokeWidth={ICON_STROKE}
                    absoluteStrokeWidth
                    aria-hidden
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}

          <li className="min-w-0">
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(true)}
              className={cn(
                "flex h-full min-h-14 w-full flex-col items-center justify-center gap-0.5 px-1 text-[0.625rem] font-medium transition-colors",
                moreOpen || moreActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <MoreHorizontal
                size={ICON_SIZE.lg}
                strokeWidth={ICON_STROKE}
                absoluteStrokeWidth
                aria-hidden
              />
              <span>Mais</span>
            </button>
          </li>
        </ul>
      </nav>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
        <DialogContent
          className="top-auto bottom-0 left-0 max-h-[85dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-b-none rounded-t-3xl border-border-subtle p-0 sm:max-w-none"
          showCloseButton
        >
          <DialogHeader className="border-b border-border-subtle px-5 py-4 text-left">
            <DialogTitle>Mais opções</DialogTitle>
          </DialogHeader>
          <div className="overflow-y-auto px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
            <ul className="flex flex-col gap-1">
              {moreItems.map((item) => {
                const active = isNavItemActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMoreOpen(false)}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/15 text-primary"
                          : "text-foreground hover:bg-surface-hover",
                      )}
                    >
                      <Icon
                        size={ICON_SIZE.lg}
                        strokeWidth={ICON_STROKE}
                        absoluteStrokeWidth
                        aria-hidden
                      />
                      <span className="min-w-0">
                        <span className="block">{item.label}</span>
                        <span className="block text-xs font-normal text-muted-foreground">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 space-y-3 border-t border-border-subtle pt-3">
              <div className="px-1">
                <p className="mb-2 px-2 text-xs font-medium text-muted-foreground">
                  Tema
                </p>
                <ThemeToggle className="w-full" />
              </div>
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="h-12 w-full justify-start gap-3 rounded-2xl text-muted-foreground"
                >
                  <LogOut
                    size={ICON_SIZE.lg}
                    strokeWidth={ICON_STROKE}
                    absoluteStrokeWidth
                  />
                  Sair
                </Button>
              </form>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
