"use client";

import type { FC } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useUsersList } from "@/src/api/generated/endpoints/users/users";
import { UserListRole, UserListStatus } from "@/src/api/generated/models";
import LinkList from "@/src/components/membership/LinkList";
import { displayName } from "@/src/lib/people";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import FilterSelect from "../FilterSelect";
import ListError from "../ListError";
import Pager from "../Pager";
import SearchField from "../SearchField";
import { useListParams } from "../use-list-params";
import scss from "../Admin.module.scss";
import UserCreate from "./UserCreate";

const FILTERS = ["search", "role", "access", "profile"] as const;

// `is_active` is the ban; `status` only says whether the profile is filled in.
const ACCESS_OPTIONS = [
  { value: "true", label: "Активные" },
  { value: "false", label: "Заблокированные" },
];
const PROFILE_OPTIONS = [
  { value: UserListStatus.Active, label: "Заполнен" },
  { value: UserListStatus.Inactive, label: "Не заполнен" },
];

const UsersAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const users = useUsersList(
    {
      search: values.search || undefined,
      role: values.role || undefined,
      is_active: values.access || undefined,
      status: values.profile || undefined,
      page: page > 1 ? page : undefined,
    },
    { query: { placeholderData: keepPreviousData } },
  );
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (users.isPending) return <FormSkeleton rows={6} />;
    if (users.isError) {
      return <ListError error={users.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void users.refetch()} />;
    }
    return (
      <div aria-busy={users.isFetching}>
        <LinkList
          items={users.data.results.map((user) => {
            const name = displayName(user);
            return {
              key: user.id ?? user.username,
              href: `/admin/users/${user.id}`,
              title: name,
              meta: [name === user.username ? "" : user.username, choiceLabel(choices.data?.roles, user.role)],
              tag: user.is_active === false ? "Заблокирован" : user.status === UserListStatus.Inactive ? "Без профиля" : undefined,
            };
          })}
          empty={filtered ? "Никого не нашли. Измените поиск или фильтры." : "Пользователей пока нет."}
        />
        <Pager page={page} count={users.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={scss.toolbar}>
        <SearchField
          id="users-search"
          label="Поиск"
          placeholder="Имя, фамилия или логин"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          id="users-role"
          label="Роль"
          value={values.role}
          allLabel="Все роли"
          options={Object.values(UserListRole).map((value) => ({ value, label: choiceLabel(choices.data?.roles, value) }))}
          onChange={(role) => set({ role })}
        />
        <FilterSelect
          id="users-access"
          label="Доступ"
          value={values.access}
          allLabel="Все"
          options={ACCESS_OPTIONS}
          onChange={(access) => set({ access })}
        />
        <FilterSelect
          id="users-profile"
          label="Профиль"
          value={values.profile}
          allLabel="Любой"
          options={PROFILE_OPTIONS}
          onChange={(profile) => set({ profile })}
        />
        <UserCreate />
      </div>
      {list()}
    </>
  );
};

export default UsersAdmin;
