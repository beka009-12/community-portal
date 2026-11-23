"use client";

import { type FC, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isForbidden, isNotFound } from "@/src/api/errors";
import { useProjectsTasksRead } from "@/src/api/generated/endpoints/tasks/tasks";
import { NotificationType } from "@/src/api/generated/models";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotifications,
} from "@/src/api/notifications";
import ListError from "@/src/components/admin/ListError";
import { useListParams } from "@/src/components/admin/use-list-params";
import Facts from "@/src/components/portal/Facts";
import PortalPager from "@/src/components/portal/PortalPager";
import { FilterPills, Toolbar } from "@/src/components/portal/Toolbar";
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import { formatDateTime, isOverdue, taskHref } from "@/src/lib/tasks";
import { formatAgo } from "@/src/lib/time-ago";
import { useHydrated } from "@/src/lib/use-hydrated";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import NotificationSummary, { type NotificationItem, TypedAvatar, useNow, verbOf } from "./NotificationSummary";
import summary from "./NotificationSummary.module.scss";
import { BellIcon } from "@/src/ui/icons";
import scss from "./Notifications.module.scss";

const FILTERS = ["unread", "type", "n"] as const;
const TYPES = Object.values(NotificationType);
const WIDE = "(min-width: 1180px)";

type Shown = "all" | "unread" | NotificationType;
type Item = NotificationItem;

const PILL_LABELS: Record<NotificationType, string> = {
  Assigned: "Назначения",
  Comment: "Комментарии",
  Mention: "Упоминания",
};

const subscribeWide = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// Two columns on a wide screen; on a narrower one the chosen notification
// opens over the list.
const useWide = (): boolean =>
  useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => true);

interface IInboxRowProps {
  item: Item;
  selected: boolean;
  now: Date | null;
  onSelect: (item: Item) => void;
}

const InboxRow: FC<IInboxRowProps> = ({ item, selected, now, onSelect }) => {
  const choices = useChoices();
  return (
    <li>
      <button
        type="button"
        className={`${scss.row} ${item.is_read ? "" : scss.unread} ${selected ? scss.selected : ""}`}
        aria-current={selected ? "true" : undefined}
        onClick={() => onSelect(item)}
      >
        <NotificationSummary
          item={item}
          meta={[choiceLabel(choices.data?.notification_types, item.type), now ? formatAgo(item.created_at, now) : ""]
            .filter(Boolean)
            .join(" · ")}
        />
      </button>
    </li>
  );
};

interface IDetailProps {
  item: Item;
}

// The chosen notification in full, with the task it's about.
const Detail: FC<IDetailProps> = ({ item }) => {
  const choices = useChoices();
  const projectId = item.task?.project?.id;
  const taskId = item.task?.id;
  const known = projectId !== undefined && taskId !== undefined;
  const task = useProjectsTasksRead(String(projectId ?? ""), String(taskId ?? ""), { query: { enabled: known } });
  const actor = item.actor ? displayName(item.actor) || "Без имени" : "Кто-то";
  const gone = !known || isNotFound(task.error) || isForbidden(task.error);
  const overdue = isOverdue(task.data?.due_date, task.data?.status);

  return (
    <div className={scss.detail}>
      <div className={scss.who}>
        <TypedAvatar item={item} big />
        <span>
          <span className={summary.sentence}>
            <b>{actor}</b> {verbOf(item).full}
          </span>
          <small>{formatDateTime(item.created_at)}</small>
        </span>
      </div>
      <h2 className={scss.title}>{item.task?.title ?? "Задача"}</h2>
      {item.comment?.text && <p className={scss.quote}>«{item.comment.text}»</p>}
      {gone ? (
        <p className={kit.plainEmpty}>Задача недоступна: её удалили или вас убрали из проекта.</p>
      ) : task.isError ? (
        <p role="alert" className={form.alert}>
          Не удалось загрузить задачу.
          <button type="button" className={form.retry} onClick={() => void task.refetch()}>
            Повторить
          </button>
        </p>
      ) : (
        <>
          <Facts
            facts={[
              { label: "Проект", value: item.task?.project?.name ?? "…" },
              { label: "Колонка", value: task.data ? choiceLabel(choices.data?.task_statuses, task.data.status) : "…" },
              { label: "Приоритет", value: task.data ? choiceLabel(choices.data?.task_priorities, task.data.priority) : "…" },
              {
                label: "Срок",
                value: !task.data ? (
                  "…"
                ) : task.data.due_date ? (
                  <span className={overdue ? scss.late : undefined}>
                    {formatDay(task.data.due_date)}
                    {overdue ? ", просрочена" : ""}
                  </span>
                ) : (
                  "Без срока"
                ),
              },
            ]}
          />
          <Link href={taskHref(projectId, taskId)} className={`${form.button} ${scss.open}`}>
            Открыть задачу
          </Link>
        </>
      )}
    </div>
  );
};

// The page's one action, in its header. Shares the unread count with the
// rail's badge: see useHydrated.
export const ReadAllButton: FC = () => {
  const unreadCount = useUnreadNotifications().data?.count ?? 0;
  const hydrated = useHydrated();
  const readAll = useMarkAllNotificationsRead();

  return (
    <>
      <button
        type="button"
        className={form.button}
        disabled={!hydrated || unreadCount === 0 || readAll.isPending}
        aria-busy={readAll.isPending}
        onClick={() => readAll.mutate()}
      >
        {readAll.isPending ? "Отмечаем…" : "Прочитать все"}
      </button>
      {readAll.isError && (
        <p role="alert" className={form.error}>
          Не удалось отметить. Попробуйте ещё раз.
        </p>
      )}
    </>
  );
};

// Newest first (API.md). A list of short lines; the chosen one opens beside
// it with its task (user, 2026-10-27).
const Notifications: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const hydrated = useHydrated();
  const wide = useWide();
  const now = useNow();
  const markRead = useMarkNotificationRead();
  // Kept after a click: under «Непрочитанные» the read one leaves the list.
  const [picked, setPicked] = useState<Item | null>(null);

  const type = TYPES.find((value) => value === values.type);
  const notifications = useNotifications({
    is_read: values.unread ? false : undefined,
    type,
    page: page > 1 ? page : undefined,
  });
  const all = useNotifications({});
  const unreadCount = useUnreadNotifications().data?.count;
  const assigned = useNotifications({ type: NotificationType.Assigned });
  const comments = useNotifications({ type: NotificationType.Comment });
  const mentions = useNotifications({ type: NotificationType.Mention });
  const typeCounts: Record<NotificationType, number | undefined> = {
    Assigned: assigned.data?.count,
    Comment: comments.data?.count,
    Mention: mentions.data?.count,
  };

  const shown: Shown = values.unread ? "unread" : (type ?? "all");
  const items = (notifications.data?.results ?? []).flatMap((item) => (item.id === undefined ? [] : [{ ...item, id: item.id }]));
  const chosenId = Number(values.n) || undefined;
  const chosen =
    items.find((item) => item.id === chosenId) ??
    (picked && picked.id === chosenId ? picked : null) ??
    // Nothing picked yet: the first unread one is shown, not marked read.
    (wide ? (items.find((item) => !item.is_read) ?? items[0] ?? null) : null);

  const select = (item: Item) => {
    setPicked(item);
    set({ n: String(item.id) }, page);
    if (!item.is_read) markRead.mutate({ id: String(item.id), data: { is_read: true } });
  };

  const list = () => {
    // The unread list shares its query with the rail's badge: wait for hydration.
    if (!hydrated || notifications.isPending) return <FormSkeleton rows={6} />;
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
    if (items.length === 0) {
      return (
        // A phone: the whole free height, the bell over the words.
        <div className={`${kit.card} ${scss.empty}`}>
          <span className={scss.emptyIcon} aria-hidden="true">
            <BellIcon />
          </span>
          <p className={kit.plainEmpty}>
            {shown === "all"
              ? "Уведомлений пока нет. Они приходят, когда вас назначают на задачу, комментируют её или упоминают вас."
              : "Здесь пусто. Посмотрите все уведомления."}
          </p>
        </div>
      );
    }
    return (
      <div className={scss.inbox}>
        <div className={scss.list} aria-busy={notifications.isFetching}>
          <ul>
            {items.map((item) => (
              <InboxRow key={item.id} item={item} selected={wide && chosen?.id === item.id} now={now} onSelect={select} />
            ))}
          </ul>
          <div className={scss.pager}>
            <PortalPager page={page} count={notifications.data.count} onPage={setPage} />
          </div>
        </div>
        {wide && chosen && <Detail key={chosen.id} item={chosen} />}
      </div>
    );
  };

  return (
    <>
      <Toolbar>
        <FilterPills<Shown>
          label="Какие показать"
          value={shown}
          options={[
            { value: "all", label: "Все", count: all.data?.count },
            { value: "unread", label: "Непрочитанные", count: unreadCount },
            ...TYPES.map((value) => ({ value, label: PILL_LABELS[value], count: typeCounts[value] })),
          ]}
          onChange={(next) =>
            set({
              unread: next === "unread" ? "1" : "",
              type: next === "all" || next === "unread" ? "" : next,
              n: "",
            })
          }
        />
      </Toolbar>
      {list()}
      {!wide && chosen && (
        <Dialog open title="Уведомление" confirmDiscard={false} onClose={() => set({ n: "" }, page)}>
          <Detail item={chosen} />
        </Dialog>
      )}
    </>
  );
};

export default Notifications;
