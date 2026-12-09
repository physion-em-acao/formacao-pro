export type NotificationKind = "sale" | "renewal";

export const NOTIFICATION_KIND_LABELS: Record<NotificationKind, string> = {
  sale: "Nova venda",
  renewal: "Renovação",
};

export const NOTIFICATIONS_PAGE_HREF = "/admin/notificacoes";

export interface NotificationInput {
  kind: NotificationKind;
  title: string;
  body?: string | null;
  url?: string | null;
  /** Evita duplicar o mesmo evento (ex.: reentrega do webhook). */
  dedupeKey?: string | null;
}

export interface NotificationItem {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  url: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationFeed {
  items: NotificationItem[];
  unreadCount: number;
}

export const EMPTY_FEED: NotificationFeed = { items: [], unreadCount: 0 };
