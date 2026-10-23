"use client";

import type { FC } from "react";
import { useNewRequests } from "@/src/api/client-requests";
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

export const NAV_BADGES = {
  "new-requests": NewRequestsBadge,
} satisfies Record<string, FC>;

export type NavBadgeKind = keyof typeof NAV_BADGES;
