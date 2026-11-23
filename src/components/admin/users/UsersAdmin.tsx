"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getUsersListQueryOptions, useUsersList } from "@/src/api/generated/endpoints/users/users";
import { type UserList, UserListRole, UserListStatus, type UsersListParams } from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import PortalPager from "@/src/components/portal/PortalPager";
import PortalRows, { type IPortalRow } from "@/src/components/portal/PortalRows";
import StatCards from "@/src/components/portal/StatCards";
import { FilterPills, PillSearch, Toolbar } from "@/src/components/portal/Toolbar";
import { displayName, initials } from "@/src/lib/people";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import ListError from "../ListError";
import { useListParams } from "../use-list-params";

const FILTERS = ["search", "role", "access", "profile"] as const;

type Filter = Exclude<(typeof FILTERS)[number], "search">;
type View = "all" | "admins" | "members" | "noProfile" | "blocked";

// A pill per view. They set the same URL params the overview links to
// (?profile=Inactive, ?access=false); `is_active` is the ban, `status` only
// says whether the profile is filled in.
const VIEWS: { value: View; label: string; filter: Partial<Record<Filter, string>> }[] = [
  { value: "all", label: "Все", filter: {} },
  { value: "admins", label: "Админы", filter: { role: UserListRole.Admin } },
  { value: "members", label: "Участники", filter: { role: UserListRole.Member } },
  { value: "noProfile", label: "Без профиля", filter: { profile: UserListStatus.Inactive } },
  { value: "blocked", label: "Заблокированы", filter: { access: "false" } },
];

const toParams = (filter: Partial<Record<Filter, string>>): UsersListParams => ({
  role: filter.role || undefined,
  is_active: filter.access || undefined,
  status: filter.profile || undefined,
});

const userTag = (user: UserList): IPortalRow["tag"] => {
  if (user.is_active === false) return { text: "Заблокирован", tone: "danger" };
  if (user.status === UserListStatus.Inactive) return { text: "Без профиля", tone: "soft" };
  return undefined;
};

const UsersAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const stats = useStats();
  const users = useUsersList(
    { ...toParams(values), search: values.search || undefined, page: page > 1 ? page : undefined },
    { query: { placeholderData: keepPreviousData } },
  );
  const counts = useQueries({ queries: VIEWS.map((view) => getUsersListQueryOptions(toParams(view.filter))) });
  const count = (view: View) => counts[VIEWS.findIndex((item) => item.value === view)]?.data?.count;

  const view =
    VIEWS.find((item) => FILTERS.every((key) => key === "search" || (item.filter[key] ?? "") === values[key]))?.value ?? null;
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (users.isPending) return <FormSkeleton rows={6} />;
    if (users.isError) {
      return <ListError error={users.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void users.refetch()} />;
    }
    return (
      <div aria-busy={users.isFetching}>
        <PortalRows
          rows={users.data.results.map((user) => {
            const name = displayName(user);
            return {
              key: user.id ?? user.username,
              href: `/admin/users/${user.id}`,
              title: name,
              subtitle: `@${user.username}`,
              image: user.avatar,
              fallback: initials(user),
              meta: choiceLabel(choices.data?.roles, user.role),
              tag: userTag(user),
            };
          })}
          empty={filtered ? "Никого не нашли. Измените поиск или фильтр." : "Участников пока нет."}
          footer={<PortalPager page={page} count={users.data.count} onPage={setPage} />}
        />
      </div>
    );
  };

  return (
    <>
      <StatCards
        stats={[
          { label: "Всего", value: count("all") },
          { label: "На витрине", value: stats.data?.members_count },
          { label: "Без профиля", value: count("noProfile"), hot: Boolean(count("noProfile")) },
          { label: "Заблокированы", value: count("blocked") },
        ]}
      />
      <Toolbar>
        <FilterPills
          label="Кого показать"
          value={view}
          options={VIEWS.map((item) => ({ value: item.value, label: item.label, count: count(item.value) }))}
          onChange={(next) => {
            const filter = VIEWS.find((item) => item.value === next)?.filter ?? {};
            set({ role: filter.role ?? "", access: filter.access ?? "", profile: filter.profile ?? "" });
          }}
        />
        <PillSearch label="Поиск" placeholder="Имя или логин" value={values.search} onSearch={(search) => set({ search })} />
      </Toolbar>
      {list()}
    </>
  );
};

export default UsersAdmin;
