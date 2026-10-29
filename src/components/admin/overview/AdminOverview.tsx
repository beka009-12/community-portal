"use client";

import type { CSSProperties, FC, ReactNode } from "react";
import Link from "next/link";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useNewRequests } from "@/src/api/client-requests";
import { useClientRequestsList } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { useProjectsList } from "@/src/api/generated/endpoints/projects/projects";
import { getTeamsReadQueryOptions } from "@/src/api/generated/endpoints/teams/teams";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import {
  ClientRequestListStatus,
  type MemberShort,
  ProjectListStatus,
  UserListStatus,
} from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import { useAllTeams } from "@/src/api/teams";
import { REQUEST_STATUS_TONE } from "@/src/components/admin/requests/RequestsAdmin";
import Section from "@/src/components/dashboard/Section";
import { Columns, Pair } from "@/src/components/portal/Columns";
import Hero, { HeroBones } from "@/src/components/portal/Hero";
import { RowAvatar } from "@/src/components/portal/PortalRows";
import StatCards, { formatCount } from "@/src/components/portal/StatCards";
import Tag from "@/src/components/portal/Tag";
import WeekCalendar from "@/src/components/portal/WeekCalendar";
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName, initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { formatDay } from "@/src/lib/resume-format";
import { useHydrated } from "@/src/lib/use-hydrated";
import form from "@/src/ui/form/form.module.scss";
import scss from "./AdminOverview.module.scss";

const LATEST_REQUESTS = 5;
const LEADS_SHOWN = 3;

type StageStyle = CSSProperties & Record<"--order", number>;

interface IAttentionRow {
  title: string;
  caption: string;
  count: number | undefined;
  href: string;
}

interface ILead {
  user: MemberShort & { id: number };
  teams: string[];
}

// The banner: requests waiting for the admin, or a calm line when none are.
function requestsBanner(fresh: number, reviewing: number) {
  const waiting = fresh + reviewing;
  if (waiting === 0) {
    return { title: "Все заявки разобраны", body: "Новые заявки приходят с формы на сайте и появятся здесь.", href: null };
  }
  const parts = [
    fresh > 0 ? `${fresh} ${plural(fresh, "новая", "новые", "новых")}` : "",
    reviewing > 0 ? `${reviewing} на рассмотрении` : "",
  ].filter(Boolean);
  return {
    title: `${waiting} ${plural(waiting, "заявка ждёт", "заявки ждут", "заявок ждут")} решения`,
    body: `${parts.join(" и ")}. Примите заявку и создайте из неё проект или отклоните её.`,
    href: fresh > 0 ? "/admin/requests?status=New" : "/admin/requests?status=Reviewing",
  };
}

// One block of the page coming in, a beat after the one before it.
const Stage: FC<{ order: number; children: ReactNode }> = ({ order, children }) => {
  const style: StageStyle = { "--order": order };
  return (
    <div className={scss.stage} style={style}>
      {children}
    </div>
  );
};

// Rows of a list while it loads: a circle and two lines each.
const RowBones: FC<{ rows: number; round?: boolean }> = ({ rows, round = false }) => (
  <ul className={kit.attention} aria-hidden="true">
    {Array.from({ length: rows }, (_, index) => (
      <li key={index} className={`${kit.attentionRow} ${scss.ghost}`}>
        {round && <span className={`${scss.bone} ${scss.round}`} />}
        <span className={kit.rowText}>
          <span className={`${scss.bone} ${scss.line}`} style={{ width: `${56 - index * 8}%` }} />
          <span className={`${scss.bone} ${scss.line} ${scss.short}`} />
        </span>
      </li>
    ))}
  </ul>
);

// Every number is a count from the list it links to: the API has no admin
// summary, and page 1 of a list carries the total.
const AdminOverview: FC = () => {
  const choices = useChoices();
  const stats = useStats();
  const users = useUsersList();
  const noProfile = useUsersList({ status: UserListStatus.Inactive });
  const blocked = useUsersList({ is_active: "false" });
  const inProgress = useProjectsList({ status: ProjectListStatus.In_progress });
  const fresh = useNewRequests();
  // Shared with the rail's badge: shown as the server rendered it until hydrated (see useHydrated).
  const hydrated = useHydrated();
  const freshData = hydrated ? fresh.data : undefined;
  const reviewing = useClientRequestsList({ status: ClientRequestListStatus.Reviewing });
  const latest = useClientRequestsList();
  // No list of leads in the API: each team's roster has them, a request per team.
  const teams = useAllTeams();
  const teamDetails = useQueries({
    queries: (teams.data ?? []).flatMap((team) => (team.id === undefined ? [] : [getTeamsReadQueryOptions(String(team.id))])),
  });

  const queries: UseQueryResult<unknown, unknown>[] = [
    stats,
    users,
    noProfile,
    blocked,
    inProgress,
    fresh,
    reviewing,
    latest,
    teams,
    ...teamDetails,
  ];
  const failed = queries.filter((query) => query.isError);
  const teamsReady = teams.isSuccess && teamDetails.every((query) => query.isSuccess);

  const leads = new Map<number, ILead>();
  const inTeams = new Set<number>();
  let leaderless = 0;
  for (const query of teamDetails) {
    const team = query.data;
    if (!team) continue;
    let led = false;
    for (const member of team.members ?? []) {
      const user = member.user;
      if (user?.id === undefined) continue;
      inTeams.add(user.id);
      if (member.role !== "Team_Lead") continue;
      led = true;
      const lead = leads.get(user.id) ?? { user: { ...user, id: user.id }, teams: [] };
      lead.teams.push(team.name);
      leads.set(user.id, lead);
    }
    if (!led) leaderless += 1;
  }
  const shownLeads = [...leads.values()].slice(0, LEADS_SHOWN);
  const people = teamsReady ? inTeams.size : undefined;

  const freshCount = freshData?.count;
  const reviewingCount = reviewing.data?.count;
  const banner =
    freshCount === undefined || reviewingCount === undefined ? null : requestsBanner(freshCount, reviewingCount);
  // Requests have the banner: these are the people and teams that need the admin.
  const attention: IAttentionRow[] = [
    { title: "Без профиля", caption: "Не видны на витрине и в поиске тимлидов", count: noProfile.data?.count, href: "/admin/users?profile=Inactive" },
    { title: "Заблокированы", caption: "Не могут войти", count: blocked.data?.count, href: "/admin/users?access=false" },
    { title: "Команды без тимлида", caption: "Тимлида назначают в настройках команды", count: teamsReady ? leaderless : undefined, href: "/admin/teams" },
  ];
  const requests = (latest.data?.results ?? []).slice(0, LATEST_REQUESTS);

  const aside = (
    <>
      <Stage order={1}>
        <section className={kit.card} aria-label="Календарь">
          <WeekCalendar />
        </section>
      </Stage>
      <Stage order={2}>
        <Section title="Последние заявки" description="С формы на сайте, новые сверху">
          {latest.isPending ? (
            <RowBones rows={3} />
          ) : requests.length === 0 ? (
            <p className={kit.plainEmpty}>Заявок ещё не было.</p>
          ) : (
            <ul className={kit.attention}>
              {requests.map((request) => (
                <li key={request.id ?? request.title}>
                  <Link href={`/admin/requests/${request.id}`} className={kit.attentionRow}>
                    <span className={`${kit.rowText} ${scss.wraps}`}>
                      <b className={scss.title}>{request.title}</b>
                      <small>{[request.company, request.created_at ? formatDay(request.created_at) : ""].filter(Boolean).join(", ")}</small>
                    </span>
                    {request.status && (
                      <Tag
                        text={choiceLabel(choices.data?.client_request_statuses, request.status)}
                        tone={REQUEST_STATUS_TONE[request.status]}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </Stage>
    </>
  );

  return (
    <>
      {failed.length > 0 && (
        <p role="alert" className={`${form.alert} ${kit.notice}`}>
          Часть цифр не загрузилась.
          <button type="button" className={form.retry} onClick={() => failed.forEach((query) => void query.refetch())}>
            Повторить
          </button>
        </p>
      )}
      <Columns aside={aside}>
        <Stage order={0}>
          {banner ? (
            <Hero
              rings
              title={banner.title}
              body={banner.body}
              action={
                banner.href && (
                  <Link href={banner.href} className={form.button}>
                    Открыть заявки
                  </Link>
                )
              }
            />
          ) : fresh.isError || reviewing.isError ? (
            <Hero rings title="Заявки не загрузились" body="Нажмите «Повторить» над баннером." />
          ) : (
            <HeroBones />
          )}
        </Stage>
        <Stage order={1}>
          <StatCards
            stats={[
              {
                label: "Аккаунты",
                value: users.data?.count,
                caption: stats.data ? `${formatCount(stats.data.members_count)} на витрине` : undefined,
                href: "/admin/users",
              },
              {
                label: "Команды",
                value: stats.data?.teams_count,
                caption: people === undefined ? undefined : `${formatCount(people)} ${plural(people, "человек", "человека", "человек")} в командах`,
                href: "/admin/teams",
              },
              {
                label: "Проекты",
                value: stats.data?.projects_count,
                caption: inProgress.data ? `${formatCount(inProgress.data.count)} в работе` : undefined,
                href: "/admin/projects",
              },
              {
                label: "Компании",
                value: stats.data?.companies_count,
                caption: "По принятым заявкам",
                href: "/admin/requests?status=Accepted",
              },
            ]}
          />
        </Stage>
        <Pair>
          <Stage order={2}>
            <Section title="Тимлиды" description={leads.size > LEADS_SHOWN ? `Всего ${leads.size}` : undefined}>
              {!teamsReady ? (
                <RowBones rows={LEADS_SHOWN} round />
              ) : shownLeads.length === 0 ? (
                <p className={kit.plainEmpty}>Тимлидов пока нет. Их назначают в настройках команды.</p>
              ) : (
                <ul className={kit.attention}>
                  {shownLeads.map(({ user, teams: names }) => (
                    <li key={user.id}>
                      <Link href={`/admin/users/${user.id}`} className={kit.attentionRow}>
                        <RowAvatar image={user.avatar} fallback={initials(user)} />
                        <span className={kit.rowText}>
                          <b>{displayName(user) || "Без имени"}</b>
                          <small>{names.length > 1 ? `${names[0]} и ещё ${names.length - 1}` : names[0]}</small>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </Stage>
          <Stage order={3}>
            <Section title="Требует внимания">
              <ul className={kit.attention}>
                {attention.map((row) => (
                  <li key={row.title}>
                    <Link href={row.href} className={kit.attentionRow}>
                      <span className={kit.rowText}>
                        <b>{row.title}</b>
                        <small>{row.caption}</small>
                      </span>
                      <span className={`${kit.count} ${row.count ? kit.countHot : ""}`}>{formatCount(row.count)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          </Stage>
        </Pair>
      </Columns>
    </>
  );
};

export default AdminOverview;
