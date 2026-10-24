"use client";

import type { FC } from "react";
import { useNewRequests } from "@/src/api/client-requests";
import { useUnreadNotifications } from "@/src/api/notifications";
import scss from "./DashboardShell.module.scss";

// Live counters next to menu items. The menu config is built on the server,
// so it names a badge by key and the badge fetches its own number.
const NewRequestsBadge: FC = () => {
  const requests = useNewRequests();
  const count = requests.data?.count ?? 0;
  if (count === 0) return null;
  return (
    <span className={`${scss.count} ${scss.countAlert}`} aria-label={`Новых: ${count}`}>
      {count}
    </span>
  );
};

// The bell: unread notifications, polled once a minute.
const UnreadNotificationsBadge: FC = () => {
  const notifications = useUnreadNotifications();
  const count = notifications.data?.count ?? 0;
  if (count === 0) return null;
  return (
    <span className={`${scss.count} ${scss.countAlert}`} aria-label={`Непрочитанных: ${count}`}>
      {count > 99 ? "99+" : count}
    </span>
  );
};

export const NAV_BADGES = {
  "new-requests": NewRequestsBadge,
  "unread-notifications": UnreadNotificationsBadge,
} satisfies Record<string, FC>;

export type NavBadgeKind = keyof typeof NAV_BADGES;
