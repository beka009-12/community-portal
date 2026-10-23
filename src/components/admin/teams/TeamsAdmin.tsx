"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import { useTeamsList } from "@/src/api/generated/endpoints/teams/teams";
import LinkList from "@/src/components/membership/LinkList";
import { plural } from "@/src/lib/plural";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import ListError from "../ListError";
import Pager from "../Pager";
import SearchField from "../SearchField";
import { useListParams } from "../use-list-params";
import scss from "../Admin.module.scss";
import TeamForm from "./TeamForm";

const FILTERS = ["search"] as const;

const TeamsAdmin: FC = () => {
  const router = useRouter();
  const { values, page, set, setPage } = useListParams(FILTERS);
  const [creating, setCreating] = useState(false);
  const teams = useTeamsList(
    { search: values.search || undefined, page: page > 1 ? page : undefined },
    { query: { placeholderData: keepPreviousData } },
  );

  const list = () => {
    if (teams.isPending) return <FormSkeleton rows={6} />;
    if (teams.isError) {
      return <ListError error={teams.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void teams.refetch()} />;
    }
    return (
      <div aria-busy={teams.isFetching}>
        <LinkList
          items={teams.data.results.map((team) => {
            const count = team.members_count ?? 0;
            return {
              key: team.id ?? team.name,
              href: `/admin/teams/${team.id}`,
              title: team.name,
              image: team.image,
              meta: [count === 0 ? "Пока без участников" : `${count} ${plural(count, "участник", "участника", "участников")}`],
            };
          })}
          empty={values.search ? "Ничего не нашли. Попробуйте другое название." : "Команд пока нет."}
        />
        <Pager page={page} count={teams.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={scss.toolbar}>
        <SearchField
          id="teams-search"
          label="Поиск"
          placeholder="Название команды"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <button type="button" className={form.button} onClick={() => setCreating(true)}>
          <PlusIcon />
          Новая команда
        </button>
      </div>
      {list()}
      <Dialog open={creating} title="Новая команда" onClose={() => setCreating(false)}>
        <TeamForm
          onDone={(id) => {
            setCreating(false);
            // Straight to the new team: the roster is filled in there.
            if (id !== undefined) router.push(`/admin/teams/${id}`);
          }}
        />
      </Dialog>
    </>
  );
};

export default TeamsAdmin;
