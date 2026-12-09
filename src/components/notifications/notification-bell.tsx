import { requireAdmin } from "@/lib/auth/session";
import { getNotificationFeed } from "@/lib/notifications/queries";
import { canReceiveSalePush } from "@/lib/push/roles";

import {
  NotificationBellClient,
  type NotificationBellPlacement,
} from "./notification-bell-client";

/** Sino da central de avisos; só aparece para quem recebe avisos de vendas. */
export async function NotificationBell(props: NotificationBellPlacement) {
  const session = await requireAdmin();
  if (!canReceiveSalePush(session.role)) return null;

  const feed = await getNotificationFeed();
  return <NotificationBellClient userId={session.userId} initialFeed={feed} {...props} />;
}
