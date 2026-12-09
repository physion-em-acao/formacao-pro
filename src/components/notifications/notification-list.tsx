import { Bell, RefreshCw, ShoppingBag } from "lucide-react";
import Link from "next/link";

import { ICON_SIZE, ICON_STROKE } from "@/lib/icons";
import { formatNotificationTime } from "@/lib/notifications/format";
import type { NotificationItem } from "@/lib/notifications/types";
import { formatDateTimePtBr } from "@/lib/records/students/format";
import { cn } from "@/lib/utils";

const KIND_ICON = {
  sale: ShoppingBag,
  renewal: RefreshCw,
} as const;

interface NotificationListProps {
  items: NotificationItem[];
  onSelect: (item: NotificationItem) => void;
}

export function NotificationList({ items, onSelect }: NotificationListProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
        <Bell
          className="text-muted-foreground"
          size={ICON_SIZE.lg}
          strokeWidth={ICON_STROKE}
          aria-hidden
        />
        <p className="text-sm text-muted-foreground">
          Nenhuma notificação por enquanto.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border-subtle">
      {items.map((item) => (
        <li key={item.id}>
          <NotificationRow item={item} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}

function NotificationRow({
  item,
  onSelect,
}: {
  item: NotificationItem;
  onSelect: (item: NotificationItem) => void;
}) {
  const Icon = KIND_ICON[item.kind as keyof typeof KIND_ICON] ?? Bell;
  const unread = item.readAt === null;

  const content = (
    <>
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          unread ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground",
        )}
        aria-hidden
      >
        <Icon size={ICON_SIZE.sm} strokeWidth={ICON_STROKE} />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              unread ? "font-semibold text-foreground" : "text-muted-foreground",
            )}
          >
            {item.title}
          </span>
          <time
            dateTime={item.createdAt}
            title={formatDateTimePtBr(item.createdAt)}
            suppressHydrationWarning
            className="shrink-0 text-[0.6875rem] text-muted-foreground"
          >
            {formatNotificationTime(item.createdAt)}
          </time>
        </span>
        {item.body ? (
          <span className="line-clamp-2 block text-xs text-muted-foreground">
            {item.body}
          </span>
        ) : null}
      </span>
      {unread ? (
        <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="Não lida" />
      ) : null}
    </>
  );

  const className =
    "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none";

  if (item.url) {
    return (
      <Link href={item.url} className={className} onClick={() => onSelect(item)}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={className} onClick={() => onSelect(item)}>
      {content}
    </button>
  );
}
