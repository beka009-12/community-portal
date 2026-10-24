"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { NotificationType, type Notification } from "@/src/api/generated/models";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotifications,
} from "@/src/api/notifications";
import FilterSelect from "@/src/components/admin/FilterSelect";
import ListError from "@/src/components/admin/ListError";
import Pager from "@/src/components/admin/Pager";
import { useListParams } from "@/src/components/admin/use-list-params";
import admin from "@/src/components/admin/Admin.module.scss";
import Avatar from "@/src/components/membership/Avatar";
import membership from "@/src/components/membership/Membership.module.scss";
import { displayName, initials } from "@/src/lib/people";
import { useHydrated } from "@/src/lib/use-hydrated";
import { enumOptions, formatDateTime, taskHref } from "@/src/lib/tasks";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Notifications.module.scss";

const FILTERS = ["unread", "type"] as const;
const SHOW_OPTIONS = [{ value: "1", label: "Непрочитанные" }];
const EXCERPT = 140;

const excerpt = (text: string): string => (text.length > EXCERPT ? `${text.slice(0, EXCERPT).trimEnd()}…` : text);

interface INotificationRowProps {
  notification: Notification & { id: number };
}

const NotificationRow: FC<INotificationRowProps> = ({ notification }) => {
  const choices = useChoices();
  const markRead = useMarkNotificationRead();
  const { task, actor, comment } = notification;
  const unread = !notification.is_read;
  const read = () => {
    if (unread) markRead.mutate({ id: String(notification.id), data: { is_read: true } });
  };

  const content = (
    <>
      <Avatar image={actor?.avatar} fallback={actor ? initials(actor) : "?"} />
      <span className={membership.text}>
        <span className={membership.name}>{choiceLabel(choices.data?.notification_types, notification.type)}</span>
        {task && <span className={membership.meta}>{[task.title, task.project?.name].filter(Boolean).join(" · ")}</span>}
        {comment?.text && <span className={scss.comment}>«{excerpt(comment.text)}»</span>}
        <span className={membership.meta}>
          {[actor ? displayName(actor) : "", formatDateTime(notification.created_at)].filter(Boolean).join(" · ")}
        </span>
      </span>
      {unread && <span className={`${membership.tag} ${membership.tagLead}`}>Новое</span>}
    </>
  );
  const rowClass = `${membership.row} ${unread ? scss.unread : ""}`;

  return (
    <li className={scss.item}>
      {/* Opening the task reads the notification; the request outlives the page change. */}
      {task?.id !== undefined && task.project?.id !== undefined ? (
        <Link href={taskHref(task.project.id, task.id)} className={`${rowClass} ${membership.rowLink}`} onClick={read}>
          {content}
        </Link>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
      {unread && (
        <button type="button" className={form.smallButton} disabled={markRead.isPending} aria-busy={markRead.isPending} onClick={read}>
          Прочитано
        </button>
      )}
    </li>
  );
};

// Newest first (API.md): assignments, comments and mentions in my tasks.
const Notifications: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  // Shared with the menu badge: see useHydrated.
  const unreadCount = useUnreadNotifications().data?.count ?? 0;
  const hydrated = useHydrated();
  const readAll = useMarkAllNotificationsRead();
  const notifications = useNotifications({
    is_read: values.unread ? false : undefined,
    type: values.type || undefined,
    page: page > 1 ? page : undefined,
  });
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (notifications.isPending) return <FormSkeleton rows={6} />;
    if (notifications.isError) {
      return (
        <ListError
          error={notifications.error}
          page={page}
          onFirstPage={() => setPage(1)}
          onRetry={() => void notifications.refetch()}
        />
      );
    }
    const rows = notifications.data.results;
    return (
      <div aria-busy={notifications.isFetching}>
        {rows.length === 0 ? (
          <p className={membership.empty}>
            {filtered ? "Ничего не нашли. Измените фильтры." : "Уведомлений пока нет. Они приходят, когда вас назначают на задачу, комментируют её или упоминают вас."}
          </p>
        ) : (
          <ul className={membership.list}>
            {rows.map((notification) =>
              notification.id === undefined ? null : (
                <NotificationRow key={notification.id} notification={{ ...notification, id: notification.id }} />
              ),
            )}
          </ul>
        )}
        <Pager page={page} count={notifications.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={admin.toolbar}>
        <FilterSelect
          id="notifications-show"
          label="Показать"
          value={values.unread}
          allLabel="Все"
          options={SHOW_OPTIONS}
          onChange={(unread) => set({ unread })}
        />
        <FilterSelect
          id="notifications-type"
          label="Тип"
          value={values.type}
          allLabel="Все типы"
          options={enumOptions(NotificationType, choices.data?.notification_types)}
          onChange={(type) => set({ type })}
        />
        <button
          type="button"
          className={`${form.button} ${form.buttonGhost}`}
          disabled={!hydrated || unreadCount === 0 || readAll.isPending}
          aria-busy={readAll.isPending}
          onClick={() => readAll.mutate()}
        >
          {readAll.isPending ? "Отмечаем…" : "Прочитать все"}
        </button>
      </div>
      {readAll.isError && (
        <p role="alert" className={form.alert}>
          Не удалось отметить уведомления. Попробуйте ещё раз.
        </p>
      )}
      {list()}
    </>
  );
};

export default Notifications;
