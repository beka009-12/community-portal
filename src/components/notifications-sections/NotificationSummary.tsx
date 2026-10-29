"use client";

import type { FC, ReactNode } from "react";
import { type Notification, NotificationType } from "@/src/api/generated/models";
import { RowAvatar } from "@/src/components/portal/PortalRows";
import kit from "@/src/components/portal/Kit.module.scss";
import { initials, shortName } from "@/src/lib/people";
import { useHydrated } from "@/src/lib/use-hydrated";
import { AtIcon, BubbleIcon, SmallPlusIcon } from "@/src/ui/icons";
import scss from "./NotificationSummary.module.scss";

export type NotificationItem = Notification & { id: number };

// The verb of each kind, present tense: no guessing the actor's gender.
export const VERBS: Record<NotificationType, { short: string; full: string; icon: ReactNode }> = {
  [NotificationType.Assigned]: { short: "назначает вас", full: "назначает вас исполнителем задачи", icon: <SmallPlusIcon /> },
  [NotificationType.Comment]: { short: "комментирует", full: "комментирует задачу", icon: <BubbleIcon /> },
  [NotificationType.Mention]: { short: "упоминает вас", full: "упоминает вас в задаче", icon: <AtIcon /> },
};

export const verbOf = (item: NotificationItem) =>
  item.type ? VERBS[item.type] : { short: "пишет про", full: "пишет про задачу", icon: null };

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
  // The grey line under the sentence: kind or project, and when.
  meta: string;
}

// One notification as a line of the inbox or a card on the home page: the
// unread dot, who, what, which task. The parent is the row itself: it needs
// position: relative and 26px of left padding for the dot.
const NotificationSummary: FC<INotificationSummaryProps> = ({ item, meta }) => {
  const actor = item.actor ? shortName(item.actor) || "Без имени" : "Кто-то";
  return (
    <>
      {!item.is_read && (
        <>
          <span className={scss.dot} aria-hidden="true" />
          <span className={kit.srOnly}>Новое. </span>
        </>
      )}
      <TypedAvatar item={item} />
      <span className={scss.text}>
        <span className={scss.sentence}>
          <b>{actor}</b> {verbOf(item).short}: <span className={scss.task}>{item.task?.title ?? "задача"}</span>
        </span>
        {meta && <small>{meta}</small>}
      </span>
    </>
  );
};

export default NotificationSummary;
