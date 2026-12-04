"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { FormacaoProLogo } from "@/components/brand/formacao-pro-logo";
import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

import { SidebarProvider, useSidebar } from "./sidebar-context";

interface AdminShellProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

function AdminShellInner({ sidebar, children }: AdminShellProps) {
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const [open, setOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg-primary md:flex-row">
      <header className="z-40 flex shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-sidebar px-4 py-3 md:hidden">
        <FormacaoProLogo size="sm" href={null} />
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <X size={ICON_SIZE.lg} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
          ) : (
            <Menu size={ICON_SIZE.lg} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
          )}
        </Button>
      </header>

      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/70 transition-opacity duration-200 md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setOpen(false)}
        aria-hidden={!open}
      />

      <aside
        id="admin-sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          // Mobile: drawer overlay. Desktop: coluna fixa na viewport.
          "fixed inset-y-0 left-0 z-50 flex h-dvh flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 transition-[width,transform] duration-200",
          "md:static md:z-0 md:h-full md:shrink-0 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          "w-[min(17.5rem,88vw)]",
          collapsed ? "md:w-[4.75rem]" : "md:w-[16.5rem]",
        )}
      >
        {sidebar}
      </aside>

      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto px-3 py-4 sm:p-5 md:p-8">
        {children}
      </main>
    </div>
  );
}

export function AdminShell(props: AdminShellProps) {
  return (
    <SidebarProvider>
      <AdminShellInner {...props} />
    </SidebarProvider>
  );
}
