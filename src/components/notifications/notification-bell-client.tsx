"use client";

import { Popover } from "@base-ui/react/popover";
import { Bell } from "lucide-react";
import { useCallback, useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  loadNotificationFeed,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications/actions";
import type { NotificationFeed, NotificationItem } from "@/lib/notifications/types";

import { NotificationList } from "./notification-list";

interface NotificationBellClientProps {
  initialFeed: NotificationFeed;
  side?: "bottom" | "right";
  align?: "start" | "end";
}

function markLocally(feed: NotificationFeed, id?: string): NotificationFeed {
  const now = new Date().toISOString();
  let changed = 0;
  const items = feed.items.map((item) => {
    if (item.readAt !== null || (id && item.id !== id)) return item;
    changed += 1;
    return { ...item, readAt: now };
  });
  return { items, unreadCount: id ? Math.max(0, feed.unreadCount - changed) : 0 };
}

export function NotificationBellClient({
  initialFeed,
  side = "bottom",
  align = "end",
}: NotificationBellClientProps) {
  const [feed, setFeed] = useState(initialFeed);
  const [open, setOpen] = useState(false);
  const [, startTransition] = useTransition();

  const refresh = useCallback(() => {
    startTransition(async () => setFeed(await loadNotificationFeed()));
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) refresh();
  }

  function handleSelect(item: NotificationItem) {
    setOpen(false);
    if (item.readAt !== null) return;
    setFeed((current) => markLocally(current, item.id));
    startTransition(() => markNotificationRead(item.id));
  }

  function handleMarkAll() {
    setFeed((current) => markLocally(current));
    startTransition(() => markAllNotificationsRead());
  }

  const { unreadCount } = feed;
  const badge = unreadCount > 9 ? "9+" : String(unreadCount);
  const label =
    unreadCount > 0 ? `Notificações (${unreadCount} não lidas)` : "Notificações";

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="relative text-muted-foreground"
            aria-label={label}
            title="Notificações"
          />
        }
      >
        <Bell size={ICON_SIZE.md} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
        {unreadCount > 0 ? (
          <span
            className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] leading-none font-semibold text-primary-foreground"
            aria-hidden
          >
            {badge}
          </span>
        ) : null}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <Popover.Popup className="w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border-subtle bg-surface-elevated text-card-foreground shadow-dialog outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle px-4 py-3">
              <Popover.Title className="text-sm font-semibold text-foreground">
                Notificações
              </Popover.Title>
              {unreadCount > 0 ? (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Marcar todas como lidas
                </button>
              ) : null}
            </div>
            <div className="max-h-[min(26rem,70dvh)] overflow-y-auto">
              <NotificationList items={feed.items} onSelect={handleSelect} />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
