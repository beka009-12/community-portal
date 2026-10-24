"use client";

import type { FC } from "react";
import Link from "next/link";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useNewRequests } from "@/src/api/client-requests";
import { useClientRequestsList } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { getProjectsListQueryOptions } from "@/src/api/generated/endpoints/projects/projects";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import { ClientRequestListStatus, ProjectListStatus, UserListStatus } from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import Section from "@/src/components/dashboard/Section";
import LinkList from "@/src/components/membership/LinkList";
import members from "@/src/components/membership/Membership.module.scss";
import { formatDay } from "@/src/lib/resume-format";
import { useHydrated } from "@/src/lib/use-hydrated";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Overview.module.scss";

const LATEST_REQUESTS = 5;
const PROJECT_STATUSES = Object.values(ProjectListStatus);

const formatCount = (value: number | undefined): string => (value === undefined ? "—" : value.toLocaleString("ru-RU"));

interface IStatTileProps {
  label: string;
  value: number | undefined;
  caption?: string;
  href: string;
}

const StatTile: FC<IStatTileProps> = ({ label, value, caption, href }) => (
  <Link href={href} className={scss.tile} aria-busy={value === undefined}>
    <span className={scss.tileLabel}>{label}</span>
    <span className={scss.tileValue}>{formatCount(value)}</span>
    {caption && <span className={scss.tileCaption}>{caption}</span>}
  </Link>
);

interface IAttentionRow {
  title: string;
  caption: string;
  count: number | undefined;
  href: string;
}

// Every number is a count from the list it links to, filtered: the API has
// no admin summary, and page 1 of a list carries the total.
const AdminOverview: FC = () => {
  const choices = useChoices();
  const stats = useStats();
  const users = useUsersList();
  const noProfile = useUsersList({ status: UserListStatus.Inactive });
  const blocked = useUsersList({ is_active: "false" });
  const fresh = useNewRequests();
  // Shared with the menu badge: shown as the server rendered it until hydrated (see useHydrated).
  const hydrated = useHydrated();
  const freshData = hydrated ? fresh.data : undefined;
  const reviewing = useClientRequestsList({ status: ClientRequestListStatus.Reviewing });
  const byStatus = useQueries({
    queries: PROJECT_STATUSES.map((status) => getProjectsListQueryOptions({ status })),
  });

  const queries: UseQueryResult<unknown, unknown>[] = [stats, users, noProfile, blocked, fresh, reviewing, ...byStatus];
  const failed = queries.filter((query) => query.isError);

  const attention: IAttentionRow[] = [
    {
      title: "Новые заявки",
      caption: "Ждут, пока их возьмут в работу",
      count: freshData?.count,
      href: "/admin/requests?status=New",
    },
    {
      title: "На рассмотрении",
      caption: "Ждут решения: принять или отклонить",
      count: reviewing.data?.count,
      href: "/admin/requests?status=Reviewing",
    },
    {
      title: "Без профиля",
      caption: "Не видны на витрине и в поиске тимлидов",
      count: noProfile.data?.count,
      href: "/admin/users?profile=Inactive",
    },
    {
      title: "Заблокированы",
      caption: "Не могут войти",
      count: blocked.data?.count,
      href: "/admin/users?access=false",
    },
  ];

  const projectCounts = byStatus.map((query) => query.data?.count);
  const projectTotal = projectCounts.reduce<number>((sum, count) => sum + (count ?? 0), 0);

  return (
    <>
      {failed.length > 0 && (
        <p role="alert" className={`${form.alert} ${scss.alert}`}>
          Часть цифр не загрузилась.
          <button
            type="button"
            className={form.retry}
            onClick={() => failed.forEach((query) => void query.refetch())}
          >
            Повторить
          </button>
        </p>
      )}

      <div className={scss.tiles}>
        <StatTile
          label="Аккаунты"
          value={users.data?.count}
          caption={stats.data ? `${formatCount(stats.data.members_count)} на витрине` : undefined}
          href="/admin/users"
        />
        <StatTile label="Команды" value={stats.data?.teams_count} href="/admin/teams" />
        <StatTile label="Проекты" value={stats.data?.projects_count} href="/admin/projects" />
        <StatTile
          label="Компании"
          value={stats.data?.companies_count}
          caption="По принятым заявкам"
          href="/admin/requests?status=Accepted"
        />
      </div>

      <Section title="Требует внимания">
        <ul className={members.list}>
          {attention.map((row) => (
            <li key={row.href}>
              <Link href={row.href} className={`${members.row} ${members.rowLink}`}>
                <span className={members.text}>
                  <span className={members.name}>{row.title}</span>
                  <span className={members.meta}>{row.caption}</span>
                </span>
                <span className={`${members.tag} ${row.count ? members.tagLead : ""}`}>{formatCount(row.count)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Свежие заявки" description="Новые, ещё не взятые в работу.">
        <div className={form.stack}>
          {!hydrated || fresh.isPending ? (
            <p className={form.hint}>Загружаем…</p>
          ) : (
            <LinkList
              items={(freshData?.results ?? []).slice(0, LATEST_REQUESTS).map((request) => ({
                key: request.id ?? request.title,
                href: `/admin/requests/${request.id}`,
                title: request.title,
                meta: [`${request.company} · ${request.name}`, request.created_at ? formatDay(request.created_at) : ""],
              }))}
              empty="Новых заявок нет."
            />
          )}
          {(freshData?.count ?? 0) > LATEST_REQUESTS && (
            <Link href="/admin/requests?status=New" className={scss.more}>
              Все новые заявки
            </Link>
          )}
        </div>
      </Section>

      <Section title="Проекты по статусам" description={projectTotal > 0 ? `Всего ${formatCount(projectTotal)}.` : undefined}>
        <ul className={scss.statuses}>
          {PROJECT_STATUSES.map((status, index) => {
            const count = projectCounts[index];
            const share = projectTotal > 0 && count ? (count / projectTotal) * 100 : 0;
            return (
              <li key={status} className={scss.status}>
                <Link href={`/admin/projects?status=${status}`} className={scss.statusLink}>
                  {choiceLabel(choices.data?.project_statuses, status)}
                </Link>
                {/* The number next to it carries the value; the bar is only a glance. */}
                <span className={scss.meter} aria-hidden="true">
                  <span className={scss.meterFill} style={{ width: `${share}%` }} />
                </span>
                <span className={scss.statusCount}>{formatCount(count)}</span>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
};

export default AdminOverview;
