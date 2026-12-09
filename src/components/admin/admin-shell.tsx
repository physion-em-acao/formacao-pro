"use client";

import { FormacaoProLogo } from "@/components/brand/formacao-pro-logo";
import { cn } from "@/lib/utils";

import { SidebarProvider, useSidebar } from "./sidebar-context";

interface AdminShellProps {
  sidebar: React.ReactNode;
  mobileNav?: React.ReactNode;
  /** Ações à direita do header mobile (ex.: sino de notificações). */
  mobileHeaderActions?: React.ReactNode;
  children: React.ReactNode;
}

function AdminShellInner({
  sidebar,
  mobileNav,
  mobileHeaderActions,
  children,
}: AdminShellProps) {
  const { collapsed } = useSidebar();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg-primary md:flex-row">
      {/* Safe-area: no modo standalone (status bar translúcida) o header desce abaixo do notch. */}
      <header className="z-30 flex shrink-0 items-center gap-3 border-b border-border-subtle bg-sidebar px-4 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pb-3 md:hidden">
        <FormacaoProLogo size="sm" href="/admin" />
        {mobileHeaderActions ? (
          <div className="ml-auto flex items-center gap-1">{mobileHeaderActions}</div>
        ) : null}
      </header>

      <aside
        id="admin-sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "hidden h-full shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 md:flex",
          collapsed ? "md:w-[4.75rem]" : "md:w-[16.5rem]",
        )}
      >
        {sidebar}
      </aside>

      <main
        className={cn(
          "min-h-0 min-w-0 flex-1 overflow-y-auto px-3 py-4 sm:p-5 md:p-8",
          // Espaço para bottom nav + safe area no mobile.
          "pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-8",
        )}
      >
        {children}
      </main>

      {mobileNav}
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
