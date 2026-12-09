"use client";

import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useEffect, useState } from "react";

import { FormacaoProLogo } from "@/components/brand/formacao-pro-logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

import { useSidebar } from "./sidebar-context";
import { SidebarNav } from "./sidebar-nav";

interface SidebarPanelProps {
  displayName: string;
  allowedHrefs: string[];
  notifications?: React.ReactNode;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  return isDesktop;
}

export function SidebarPanel({
  displayName,
  allowedHrefs,
  notifications,
}: SidebarPanelProps) {
  const { collapsed, toggleCollapsed } = useSidebar();
  const isDesktop = useIsDesktop();
  const compact = collapsed && isDesktop;
  const firstName = displayName.split(" ")[0];

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex flex-col gap-4 px-1 pt-1 pb-5",
          compact ? "items-center" : "items-stretch",
        )}
      >
        <div
          className={cn(
            "flex w-full items-center gap-2",
            compact ? "flex-col" : "justify-between",
          )}
        >
          <FormacaoProLogo
            showWordmark={!compact}
            className={cn(compact && "justify-center")}
          />
          <div className={cn("flex items-center gap-1", compact && "flex-col")}>
            {notifications}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="hidden text-muted-foreground md:inline-flex"
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              aria-pressed={collapsed ? "true" : "false"}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <PanelLeftOpen
                  size={ICON_SIZE.sm}
                  strokeWidth={ICON_STROKE}
                  absoluteStrokeWidth
                />
              ) : (
                <PanelLeftClose
                  size={ICON_SIZE.sm}
                  strokeWidth={ICON_STROKE}
                  absoluteStrokeWidth
                />
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <div
            aria-hidden
            className={cn(
              "flex items-center justify-center rounded-full border border-border-subtle bg-surface-elevated font-semibold text-primary shadow-avatar",
              compact ? "size-9 text-xs" : "size-12 text-sm",
            )}
            title={displayName}
          >
            {getInitials(displayName)}
          </div>
          {!compact ? (
            <div className="min-w-0">
              <p className="text-[0.6875rem] text-muted-foreground">
                Bem-vindo,
              </p>
              <p className="truncate text-sm font-semibold text-foreground">
                {displayName.includes("@") ? firstName : displayName}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-0.5">
        <SidebarNav allowedHrefs={allowedHrefs} collapsed={compact} />
      </div>

      <div className="mt-auto space-y-3 px-0.5 pt-4 pb-1">
        <ThemeToggle compact={compact} className={cn(!compact && "w-full")} />
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            title="Sair"
            aria-label="Sair"
            className={cn(
              "h-auto w-full rounded-2xl font-normal text-muted-foreground hover:bg-surface-hover hover:text-foreground",
              compact
                ? "justify-center px-0 py-3"
                : "justify-start gap-3 px-3.5 py-3 text-[0.9375rem]",
            )}
          >
            <LogOut
              size={ICON_SIZE.lg}
              strokeWidth={ICON_STROKE}
              absoluteStrokeWidth
            />
            {!compact ? <span>Sair</span> : null}
          </Button>
        </form>
      </div>
    </div>
  );
}
