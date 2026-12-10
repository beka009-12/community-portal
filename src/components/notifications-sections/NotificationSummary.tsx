"use client";

import type { FC, ReactNode } from "react";
import { type Notification, NotificationType } from "@/src/api/generated/models";
import { RowAvatar } from "@/src/components/portal/PortalRows";
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName, initials } from "@/src/lib/people";
import { formatAgo } from "@/src/lib/time-ago";
import { useHydrated } from "@/src/lib/use-hydrated";
import { AtIcon, BubbleIcon, SmallPlusIcon } from "@/src/ui/icons";
import scss from "./NotificationSummary.module.scss";

export type NotificationItem = Notification & { id: number };

// The verb of each kind, present tense: no guessing the actor's gender.
export const VERBS: Record<NotificationType, { text: string; icon: ReactNode }> = {
  [NotificationType.Assigned]: { text: "назначает вас исполнителем задачи", icon: <SmallPlusIcon /> },
  [NotificationType.Comment]: { text: "комментирует задачу", icon: <BubbleIcon /> },
  [NotificationType.Mention]: { text: "упоминает вас в задаче", icon: <AtIcon /> },
};

export const verbOf = (item: NotificationItem) =>
  item.type ? VERBS[item.type] : { text: "пишет про задачу", icon: null };

// The clock for "13 мин назад": the visitor's, once hydrated.
export const useNow = (): Date | null => (useHydrated() ? new Date() : null);

interface ITypedAvatarProps {
  item: NotificationItem;
  big?: boolean;
}

// The actor, with what happened as a badge on the corner. The badge's ring
// takes --note-bg, the colour of whatever the avatar sits on.
export const TypedAvatar: FC<ITypedAvatarProps> = ({ item, big = false }) => (
  <span className={`${scss.avatar} ${big ? scss.avatarBig : ""}`}>
    <RowAvatar image={item.actor?.avatar} fallback={item.actor ? initials(item.actor) : "?"} />
    {item.type && <span className={scss.typeBadge}>{VERBS[item.type].icon}</span>}
  </span>
);

interface INotificationSummaryProps {
  item: NotificationItem;
  now: Date | null;
}

// One notification as a line of the inbox: who, with a dot at the end while
// unread, and under it which task and when (user, 2026-12-10). What happened
// is the avatar's badge, in words for screen readers.
const NotificationSummary: FC<INotificationSummaryProps> = ({ item, now }) => (
  <>
    {!item.is_read && <span className={kit.srOnly}>Новое. </span>}
    <TypedAvatar item={item} />
    <span className={scss.text}>
      <span className={kit.noteHead}>
        <b className={scss.actor}>{item.actor ? displayName(item.actor) || "Без имени" : "Кто-то"}</b>
        {!item.is_read && <span className={kit.noteDot} aria-hidden="true" />}
      </span>
      <span className={kit.srOnly}> {verbOf(item).text} </span>
      <span className={scss.about}>
        <span className={scss.task}>{item.task?.title ?? "Задача"}</span>
        {now && (
          <time className={scss.time} dateTime={item.created_at}>
            {formatAgo(item.created_at, now)}
          </time>
        )}
      </span>
    </span>
  </>
);

export default NotificationSummary;
