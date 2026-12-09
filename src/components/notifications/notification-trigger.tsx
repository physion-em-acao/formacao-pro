"use client";

import { Popover } from "@base-ui/react/popover";
import { Bell } from "lucide-react";

import { useSidebar } from "@/components/admin/sidebar-context";
import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type NotificationTriggerLayout = "icon" | "row";

interface NotificationTriggerProps {
  layout: NotificationTriggerLayout;
  unreadCount: number;
}

function UnreadBadge({ count, floating }: { count: number; floating: boolean }) {
  if (count === 0) return null;
  return (
    <span
      className={cn(
        "flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground",
        floating ? "absolute -top-0.5 -right-0.5" : "ml-auto",
      )}
      aria-hidden
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

function triggerLabel(unreadCount: number) {
  return unreadCount > 0
    ? `Notificações (${unreadCount} não lidas)`
    : "Notificações";
}

/** Sino só com ícone (header mobile). */
function IconTrigger({ unreadCount }: { unreadCount: number }) {
  return (
    <Popover.Trigger
      render={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="relative text-muted-foreground"
          aria-label={triggerLabel(unreadCount)}
          title="Notificações"
        />
      }
    >
      <Bell size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      <UnreadBadge count={unreadCount} floating />
    </Popover.Trigger>
  );
}

/** Linha no rodapé da sidebar, no mesmo estilo do botão "Sair". */
function RowTrigger({ unreadCount }: { unreadCount: number }) {
  const { collapsed } = useSidebar();

  return (
    <Popover.Trigger
      render={
        <Button
          type="button"
          variant="ghost"
          title="Notificações"
          aria-label={triggerLabel(unreadCount)}
          className={cn(
            "relative h-auto w-full rounded-2xl font-normal text-muted-foreground hover:bg-surface-hover hover:text-foreground",
            collapsed
              ? "justify-center px-0 py-3"
              : "justify-start gap-3 px-3.5 py-3 text-[0.9375rem]",
          )}
        />
      }
    >
      <span className="relative flex">
        <Bell size={ICON_SIZE.lg} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        {collapsed ? <UnreadBadge count={unreadCount} floating /> : null}
      </span>
      {!collapsed ? (
        <>
          <span>Notificações</span>
          <UnreadBadge count={unreadCount} floating={false} />
        </>
      ) : null}
    </Popover.Trigger>
  );
}

export function NotificationTrigger({ layout, unreadCount }: NotificationTriggerProps) {
  return layout === "row" ? (
    <RowTrigger unreadCount={unreadCount} />
  ) : (
    <IconTrigger unreadCount={unreadCount} />
  );
}
