import { requireAdmin } from "@/lib/auth/session";
import { getNotificationFeed } from "@/lib/notifications/queries";
import { canReceiveSalePush } from "@/lib/push/roles";

import { NotificationBellClient } from "./notification-bell-client";

interface NotificationBellProps {
  side?: "bottom" | "right";
  align?: "start" | "end";
}

/** Sino da central de avisos; só aparece para quem recebe avisos de vendas. */
export async function NotificationBell(props: NotificationBellProps) {
  const session = await requireAdmin();
  if (!canReceiveSalePush(session.role)) return null;

  const feed = await getNotificationFeed();
  return <NotificationBellClient initialFeed={feed} {...props} />;
}
