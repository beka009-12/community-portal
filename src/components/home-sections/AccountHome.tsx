"use client";

import type { FC } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { getMeTasksListQueryOptions } from "@/src/api/generated/endpoints/tasks/tasks";
import { MeStatus, type MyTask, MyTaskStatus, NotificationType } from "@/src/api/generated/models";
import { useMarkNotificationRead, useNotifications } from "@/src/api/notifications";
import Section from "@/src/components/dashboard/Section";
import {
  type NotificationItem,
  TypedAvatar,
  useNow,
} from "@/src/components/notifications-sections/NotificationSummary";
import { Columns } from "@/src/components/portal/Columns";
import CoverGrid from "@/src/components/portal/CoverGrid";
import Hero, { HeroRings } from "@/src/components/portal/Hero";
import SplitBar, { type BarTone } from "@/src/components/portal/SplitBar";
import { formatCount } from "@/src/components/portal/StatCards";
import { RowAvatar } from "@/src/components/portal/PortalRows";
import WeekCalendar from "@/src/components/portal/WeekCalendar";
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { formatDay } from "@/src/lib/resume-format";
import { boardHref, isOverdue, taskHref } from "@/src/lib/tasks";
import { formatAgo } from "@/src/lib/time-ago";
import { LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import scss from "./AccountHome.module.scss";

// The board's columns, left to right, in the project page's colours.
const TASK_COLUMNS: { status: MyTaskStatus; tone: BarTone }[] = [
  { status: MyTaskStatus.To_do, tone: "quiet" },
  { status: MyTaskStatus.In_progress, tone: "tint" },
  { status: MyTaskStatus.Review, tone: "accent" },
  { status: MyTaskStatus.Done, tone: "ink" },
];
const NOTES_SHOWN = 3;

// Shared by the page and its skeleton, so the cards keep their headings
// while the data loads.
const COPY = {
  tasks: { title: "Мои задачи", description: "Где вы исполнитель, по колонкам досок всех ваших проектов." },
  projects: { title: "Мои проекты", description: "Карточка открывает доску задач проекта." },
  teams: "Мои команды",
  notes: "Уведомления",
};

// Placeholder widths, different per row so the bones don't look stamped.
const WIDTHS = ["58%", "42%", "50%"];

const bone = (...classes: string[]) => [scss.bone, ...classes].join(" ");

const HeroBones: FC = () => (
  <section className={kit.hero} aria-hidden="true">
    <HeroRings />
    <div className={kit.heroText}>
      <span className={bone(scss.onAccent, scss.heroTitle)} style={{ width: "62%" }} />
      <span className={bone(scss.onAccent, scss.line)} style={{ width: "88%" }} />
      <span className={bone(scss.onAccent, scss.line)} style={{ width: "54%" }} />
    </div>
  </section>
);

// The count, the bar and its legend.
const TaskBones: FC = () => (
  <>
    <div className={kit.lead}>
      <span className={bone(scss.number)} />
      <span className={bone(scss.line)} style={{ width: 120 }} />
    </div>
    <span className={bone(scss.bar)} />
    <div className={scss.legend}>
      {TASK_COLUMNS.map(({ status }) => (
        <span key={status} className={scss.text}>
          <span className={bone(scss.line)} style={{ width: "70%" }} />
          <span className={bone(scss.count)} />
        </span>
      ))}
    </div>
  </>
);

const NoteBones: FC = () => (
  <ul className={kit.notes} aria-hidden="true">
    {WIDTHS.map((width) => (
      <li key={width} className={`${kit.note} ${scss.ghost}`}>
        <span className={bone(scss.alt, scss.round)} />
        <span className={scss.text}>
          <span className={bone(scss.alt, scss.line)} style={{ width }} />
          <span className={bone(scss.alt, scss.line)} style={{ width: "80%" }} />
        </span>
      </li>
    ))}
  </ul>
);

// Before GET me/ answers: the page's own blocks, grey where their content
// goes. The calendar needs no data, so it's the real one.
const HomeSkeleton: FC = () => (
  <div aria-busy="true" aria-label="Загрузка">
    <Columns
      aside={
        <>
          <section className={kit.card} aria-label="Календарь">
            <WeekCalendar />
          </section>
          <Section title={COPY.teams}>
            <ul className={kit.teams} aria-hidden="true">
              {WIDTHS.slice(0, 2).map((width) => (
                <li key={width} className={`${kit.named} ${kit.team} ${scss.ghost}`}>
                  <span className={bone(scss.alt, scss.square)} />
                  <span className={bone(scss.alt, scss.line)} style={{ width }} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title={COPY.notes}>
            <NoteBones />
          </Section>
        </>
      }
    >
      <HeroBones />
      <Section {...COPY.tasks}>
        <div className={form.stack} aria-hidden="true">
          <TaskBones />
        </div>
      </Section>
      <Section {...COPY.projects}>
        <ul className={kit.covers} aria-hidden="true">
          {WIDTHS.map((width) => (
            <li key={width} className={`${kit.cover} ${scss.ghost}`}>
              <span className={`${kit.coverImage} ${bone(scss.alt)}`} />
              <span className={kit.coverBody}>
                <span className={bone(scss.alt, scss.line)} style={{ width }} />
                <span className={bone(scss.alt, scss.line)} style={{ width: "34%", marginTop: 8 }} />
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </Columns>
  </div>
);

type OpenTask = MyTask & { id: number; due_date: string };

interface INoteProps {
  notification: NotificationItem;
}

// What the badge on the avatar means, for screen readers. Nouns, so the
// line never has to guess the actor's gender.
const NOTE_SUBJECTS: Record<NotificationType, string> = {
  [NotificationType.Assigned]: "Назначение на задачу",
  [NotificationType.Comment]: "Комментарий к задаче",
  [NotificationType.Mention]: "Упоминание в задаче",
};

// Who, with what happened as a badge on the avatar, then the project and
// when (user, 2026-10-28). Opening it reads it, as on the notifications page.
const Note: FC<INoteProps> = ({ notification }) => {
  const markRead = useMarkNotificationRead();
  const now = useNow();
  const { task, actor } = notification;
  const unread = !notification.is_read;
  const className = `${kit.note} ${unread ? kit.noteUnread : ""}`;
  const content = (
    <>
      {unread && <span className={kit.srOnly}>Новое. </span>}
      <TypedAvatar item={notification} />
      <span className={kit.noteText}>
        <span className={kit.noteHead}>
          <b>{actor ? displayName(actor) || "Без имени" : "Кто-то"}</b>
          {unread && <span className={kit.noteDot} aria-hidden="true" />}
        </span>
        <span className={kit.srOnly}>
          {notification.type ? NOTE_SUBJECTS[notification.type] : "Задача"} «{task?.title ?? "без названия"}».
        </span>
        <small>
          <span className={kit.noteProject}>{task?.project?.name}</span>
          {now && <time dateTime={notification.created_at}>{formatAgo(notification.created_at, now)}</time>}
        </small>
      </span>
    </>
  );

  return (
    <li>
      {task?.id !== undefined && task.project?.id !== undefined ? (
        <Link
          href={taskHref(task.project.id, task.id)}
          className={className}
          onClick={() => unread && markRead.mutate({ id: String(notification.id), data: { is_read: true } })}
        >
          {content}
        </Link>
      ) : (
        <div className={className}>{content}</div>
      )}
    </li>
  );
};

// The member's day: their tasks from every project, their projects with the
// boards, their teams (user, 2026-10-27). Profile and résumé are in the menu.
const AccountHome: FC = () => {
  const me = useMeRead();
  const choices = useChoices();
  const columns = useQueries({ queries: TASK_COLUMNS.map(({ status }) => getMeTasksListQueryOptions({ status })) });
  // The rail's badge reads the unread ones; this is the plain list, another query.
  const notes = useNotifications({});

  if (me.isPending) return <HomeSkeleton />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;

  const counts = columns.map((query) => query.data?.count ?? 0);
  // The block's bar: undefined until a column's count arrives.
  const columnCounts = columns.map((query) => query.data?.count);
  const done = columnCounts.at(-1);
  const total = columnCounts.every((count) => count !== undefined)
    ? columnCounts.reduce<number>((sum, count) => sum + (count ?? 0), 0)
    : undefined;
  const doneShare = total && done !== undefined ? `, ${Math.round((done / total) * 100)}%` : "";
  const [todo, inProgress, review] = counts;
  const open = todo + inProgress + review;
  const tasksReady = columns.every((query) => query.isSuccess);
  // Only what the first pages hold: up to 20 a column, plenty for a summary.
  const openTasks = columns
    .slice(0, 3)
    .flatMap((query) => query.data?.results ?? [])
    .filter((task): task is OpenTask => task.id !== undefined && typeof task.due_date === "string");
  const overdue = openTasks.filter((task) => isOverdue(task.due_date, task.status));
  const upcoming = openTasks
    .filter((task) => !isOverdue(task.due_date, task.status))
    .map((task) => task.due_date)
    .sort()[0];

  const profileEmpty = me.data.status === MeStatus.Inactive;
  const banner = () => {
    if (profileEmpty) {
      return (
        <Hero
          rings
          title="Заполните профиль"
          body="Пока профиль пуст, вас не видно на витрине и тимлиды не найдут вас в поиске."
          action={
            <Link href="/account/profile" className={form.button}>
              Заполнить профиль
            </Link>
          }
        />
      );
    }
    if (!tasksReady) return <HeroBones />;
    if (open === 0) {
      return (
        <Hero rings title="Открытых задач нет" body="Задачи назначают на доске проекта: как только вас назначат, они появятся здесь." />
      );
    }
    const parts = [
      todo > 0 ? `${todo} к выполнению` : "",
      inProgress > 0 ? `${inProgress} в работе` : "",
      review > 0 ? `${review} на проверке` : "",
    ].filter(Boolean);
    const late = overdue[0];
    const body = [
      `${parts.join(", ")}.`,
      late ? `Просрочена «${late.title}»${late.project ? ` в ${late.project.name}` : ""}: срок был ${formatDay(late.due_date)}.` : "",
      upcoming ? `Ближайший срок: ${formatDay(upcoming)}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <Hero
        rings
        title={`${open} ${plural(open, "задача ждёт", "задачи ждут", "задач ждут")} вас${overdue.length > 0 ? `, ${overdue.length} ${plural(overdue.length, "просрочена", "просрочены", "просрочено")}` : ""}`}
        body={body}
      />
    );
  };

  const projects = me.data.projects ?? [];
  const teams = me.data.teams ?? [];
  const notifications = (notes.data?.results ?? []).slice(0, NOTES_SHOWN);

  const aside = (
    <>
      <section className={kit.card} aria-label="Календарь">
        <WeekCalendar marks={openTasks.map((task) => task.due_date)} marksNote="Точка: в этот день срок вашей задачи." />
      </section>
      <Section title={COPY.teams}>
        {teams.length === 0 ? (
          <p className={kit.plainEmpty}>Вас пока не добавили в команду. Команды собирает администратор.</p>
        ) : (
          <ul className={kit.teams}>
            {teams.map((item) => (
              <li key={item.id}>
                <Link href={`/account/teams/${item.id}`} className={`${kit.named} ${kit.team}`}>
                  <RowAvatar image={item.image} fallback={item.name.charAt(0).toUpperCase()} square />
                  <b>{item.name}</b>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Section
        title={COPY.notes}
        action={
          <Link href="/account/notifications" className={kit.cardLink}>
            Все
          </Link>
        }
      >
        {notes.isPending ? (
          <NoteBones />
        ) : notifications.length === 0 ? (
          <p className={kit.plainEmpty}>Уведомлений пока нет.</p>
        ) : (
          <ul className={kit.notes}>
            {notifications.map((notification) =>
              notification.id === undefined ? null : (
                <Note key={notification.id} notification={{ ...notification, id: notification.id }} />
              ),
            )}
          </ul>
        )}
      </Section>
    </>
  );

  return (
    <Columns aside={aside}>
      {banner()}
      <Section {...COPY.tasks}>
        {columns.some((query) => query.isError) ? (
          <LoadError onRetry={() => columns.forEach((query) => query.isError && void query.refetch())} />
        ) : !tasksReady ? (
          <div className={form.stack} aria-busy="true" aria-label="Загрузка">
            <TaskBones />
          </div>
        ) : total === 0 ? (
          <p className={kit.plainEmpty}>Вам пока не назначили ни одной задачи.</p>
        ) : (
          <>
            <div className={kit.lead}>
              <span className={kit.number}>{formatCount(done)}</span>
              <small>{total === undefined ? "из …" : `из ${formatCount(total)} готово${doneShare}`}</small>
            </div>
            <SplitBar
              label="Мои задачи по колонкам досок"
              parts={TASK_COLUMNS.map(({ status, tone }, index) => ({
                label: choiceLabel(choices.data?.task_statuses, status),
                value: columnCounts[index],
                tone,
              }))}
            />
          </>
        )}
      </Section>
      <Section {...COPY.projects}>
        <CoverGrid
          empty="Вас пока не добавили ни в один проект. В проекты добавляют тимлиды и администратор."
          items={projects.map((project) => ({
            key: project.id,
            href: boardHref(project.id),
            title: project.name,
            image: project.image,
            tag: choiceLabel(choices.data?.project_statuses, project.status) || undefined,
            caption: project.role === "Team_Lead" ? "Вы тимлид" : "Вы участник",
          }))}
        />
      </Section>
    </Columns>
  );
};

export default AccountHome;
