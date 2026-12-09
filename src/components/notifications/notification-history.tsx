"use client";

import { CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications/actions";
import type { NotificationItem } from "@/lib/notifications/types";

import { NotificationList } from "./notification-list";

/** Lista da página de histórico: abrir um aviso o marca como lido. */
export function NotificationHistoryList({ items }: { items: NotificationItem[] }) {
  const [, startTransition] = useTransition();

  function handleSelect(item: NotificationItem) {
    if (item.readAt !== null) return;
    startTransition(() => markNotificationRead(item.id));
  }

  return <NotificationList items={items} onSelect={handleSelect} />;
}

export function MarkAllReadButton({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await markAllNotificationsRead();
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="secondary"
      onClick={handleClick}
      disabled={disabled || pending}
    >
      <CheckCheck size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} absoluteStrokeWidth />
      {pending ? "Marcando..." : "Marcar todas como lidas"}
    </Button>
  );
}
