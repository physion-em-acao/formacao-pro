"use client";

import { Popover } from "@base-ui/react/popover";
import { useCallback, useEffect, useState, useTransition } from "react";

import {
  loadNotificationFeed,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications/actions";
import type { NotificationFeed, NotificationItem } from "@/lib/notifications/types";

import { NotificationList } from "./notification-list";
import {
  NotificationTrigger,
  type NotificationTriggerLayout,
} from "./notification-trigger";

export interface NotificationBellPlacement {
  layout?: NotificationTriggerLayout;
  side?: "bottom" | "right";
  align?: "start" | "end";
}

interface NotificationBellClientProps extends NotificationBellPlacement {
  initialFeed: NotificationFeed;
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
  layout = "icon",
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

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <NotificationTrigger layout={layout} unreadCount={unreadCount} />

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
