"use client";

import type { FC } from "react";
import Link from "next/link";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { useNewRequests } from "@/src/api/client-requests";
import { useClientRequestsList } from "@/src/api/generated/endpoints/client-requests/client-requests";
import { getTeamsReadQueryOptions } from "@/src/api/generated/endpoints/teams/teams";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import { ClientRequestListStatus, type MemberShort, UserListStatus } from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import { useAllTeams } from "@/src/api/teams";
import Section from "@/src/components/dashboard/Section";
import { Columns, Pair } from "@/src/components/portal/Columns";
import Hero from "@/src/components/portal/Hero";
import PeopleGrid, { type IPerson } from "@/src/components/portal/PeopleGrid";
import SplitBar from "@/src/components/portal/SplitBar";
import { formatCount } from "@/src/components/portal/StatCards";
import WeekCalendar from "@/src/components/portal/WeekCalendar";
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName, initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { formatDay } from "@/src/lib/resume-format";
import { useHydrated } from "@/src/lib/use-hydrated";
import form from "@/src/ui/form/form.module.scss";
import { ArrowRightIcon, ChevronRightIcon } from "@/src/ui/icons";

const LATEST_REQUESTS = 5;
const LEADS_SHOWN = 5;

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
function requestsBanner(fresh: number | undefined, reviewing: number | undefined) {
  if (fresh === undefined || reviewing === undefined) return { title: "Заявки", body: "Загружаем…", href: null };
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

// Every number is a count from the list it links to: the API has no admin
// summary, and page 1 of a list carries the total.
const AdminOverview: FC = () => {
  const stats = useStats();
  const users = useUsersList();
  const noProfile = useUsersList({ status: UserListStatus.Inactive });
  const blocked = useUsersList({ is_active: "false" });
  const fresh = useNewRequests();
  // Shared with the rail's badge: shown as the server rendered it until hydrated (see useHydrated).
  const hydrated = useHydrated();
  const freshData = hydrated ? fresh.data : undefined;
  const reviewing = useClientRequestsList({ status: ClientRequestListStatus.Reviewing });
  // No list of leads in the API: each team's roster has them, a request per team.
  const teams = useAllTeams();
  const teamDetails = useQueries({
    queries: (teams.data ?? []).flatMap((team) => (team.id === undefined ? [] : [getTeamsReadQueryOptions(String(team.id))])),
  });

  const queries: UseQueryResult<unknown, unknown>[] = [stats, users, noProfile, blocked, fresh, reviewing, teams, ...teamDetails];
  const failed = queries.filter((query) => query.isError);
  const teamsReady = teams.isSuccess && teamDetails.every((query) => query.isSuccess);

  const leads = new Map<number, ILead>();
  for (const query of teamDetails) {
    for (const member of query.data?.members ?? []) {
      const user = member.user;
      if (member.role !== "Team_Lead" || user?.id === undefined || !query.data) continue;
      const lead = leads.get(user.id) ?? { user: { ...user, id: user.id }, teams: [] };
      lead.teams.push(query.data.name);
      leads.set(user.id, lead);
    }
  }
  const leadPeople: IPerson[] = [...leads.values()].slice(0, LEADS_SHOWN).map(({ user, teams: names }) => ({
    key: user.id,
    name: displayName(user) || "Без имени",
    initials: initials(user),
    image: user.avatar,
    caption: names.length > 1 ? `${names[0]} и ещё ${names.length - 1}` : names[0],
    href: `/admin/users/${user.id}`,
  }));
  const projectsWithTeam = teamsReady
    ? teamDetails.reduce((sum, query) => sum + (query.data?.projects?.length ?? 0), 0)
    : undefined;

  const accounts = users.data?.count;
  const showcase = stats.data?.members_count;
  const hidden = accounts !== undefined && showcase !== undefined ? Math.max(accounts - showcase, 0) : undefined;

  const banner = requestsBanner(freshData?.count, reviewing.data?.count);
  const attention: IAttentionRow[] = [
    { title: "Новые заявки", caption: "Ждут, пока их возьмут в работу", count: freshData?.count, href: "/admin/requests?status=New" },
    { title: "На рассмотрении", caption: "Принять или отклонить", count: reviewing.data?.count, href: "/admin/requests?status=Reviewing" },
    { title: "Без профиля", caption: "Не видны на витрине и в поиске тимлидов", count: noProfile.data?.count, href: "/admin/users?profile=Inactive" },
    { title: "Заблокированы", caption: "Не могут войти", count: blocked.data?.count, href: "/admin/users?access=false" },
  ];
  const latest = (freshData?.results ?? []).slice(0, LATEST_REQUESTS);

  const aside = (
    <>
      <section className={kit.card} aria-label="Календарь">
        <WeekCalendar />
      </section>
      <Section
        title="Свежие заявки"
        description="Новые, ещё не взятые в работу"
        action={
          <Link href="/admin/requests" className={kit.cardLink}>
            Все
          </Link>
        }
      >
        {!hydrated || fresh.isPending ? (
          <p className={form.hint}>Загружаем…</p>
        ) : latest.length === 0 ? (
          <div className={kit.empty}>
            <b>Новых заявок нет</b>
            <p>Как только кто-то оставит заявку на сайте, она появится здесь.</p>
          </div>
        ) : (
          <ul className={kit.attention}>
            {latest.map((request) => (
              <li key={request.id ?? request.title}>
                <Link href={`/admin/requests/${request.id}`} className={kit.attentionRow}>
                  <span className={kit.rowText}>
                    <b>{request.title}</b>
                    <small>{[request.company, request.created_at ? formatDay(request.created_at) : ""].filter(Boolean).join(" · ")}</small>
                  </span>
                  <span className={kit.chevron}>
                    <ChevronRightIcon />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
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
        <Pair>
          <Section title="Тимлиды" description={leads.size > LEADS_SHOWN ? `Всего ${leads.size}` : undefined}>
            {teamsReady ? (
              <PeopleGrid
                people={leadPeople}
                empty="Тимлидов пока нет."
                add={{ label: "Назначить", href: "/admin/teams" }}
              />
            ) : (
              <p className={form.hint}>Загружаем…</p>
            )}
          </Section>
          <Section
            title="Аккаунты"
            action={
              <Link href="/admin/users" className={kit.iconLink} aria-label="Открыть пользователей">
                <ArrowRightIcon />
              </Link>
            }
          >
            <span className={`${kit.number} ${kit.numberBig}`}>{formatCount(accounts)}</span>
            <SplitBar
              label="Аккаунты: на витрине и скрытые"
              percent
              parts={[
                { label: `${formatCount(showcase)} на витрине`, value: showcase, tone: "ink" },
                { label: `${formatCount(hidden)} скрыты`, value: hidden, tone: "accent" },
              ]}
            />
          </Section>
        </Pair>
        <Pair>
          <Section
            title="Проекты"
            action={
              <Link href="/admin/projects" className={kit.cardLink}>
                Все проекты
              </Link>
            }
          >
            <div className={kit.lead}>
              <span className={kit.number}>{formatCount(stats.data?.projects_count)}</span>
              <small>
                {plural(stats.data?.projects_count ?? 0, "проект", "проекта", "проектов")}, из них {formatCount(projectsWithTeam)} у команд
              </small>
            </div>
            <div className={kit.tiles}>
              <Link href="/admin/teams" className={kit.tile}>
                <span className={kit.tileNumber}>{formatCount(stats.data?.teams_count)}</span>
                <small>Команды</small>
              </Link>
              <Link href="/admin/requests?status=Accepted" className={kit.tile}>
                <span className={kit.tileNumber}>{formatCount(stats.data?.companies_count)}</span>
                <small>Компании</small>
              </Link>
            </div>
          </Section>
          <Section title="Требует внимания">
            <ul className={kit.attention}>
              {attention.map((row) => (
                <li key={row.href}>
                  <Link href={row.href} className={`${kit.attentionRow} ${row.count ? kit.attentionHot : ""}`}>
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
        </Pair>
      </Columns>
    </>
  );
};

export default AdminOverview;
