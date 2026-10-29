"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { getTeamsReadQueryOptions, useTeamsList } from "@/src/api/generated/endpoints/teams/teams";
import PortalPager from "@/src/components/portal/PortalPager";
import { PillSearch, Toolbar } from "@/src/components/portal/Toolbar";
import kit from "@/src/components/portal/Kit.module.scss";
import ListError from "../ListError";
import { useListParams } from "../use-list-params";
import TeamTable, { TeamTableSkeleton } from "./TeamTable";

const FILTERS = ["search"] as const;

const TeamsAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const teams = useTeamsList(
    { search: values.search || undefined, page: page > 1 ? page : undefined },
    { query: { placeholderData: keepPreviousData } },
  );
  // The list has names and head counts only: leads, people and projects come
  // with each team's own request, the one its page and the overview reuse.
  const shown = (teams.data?.results ?? []).flatMap((team) => (team.id === undefined ? [] : [{ ...team, id: team.id }]));
  const details = useQueries({ queries: shown.map((team) => getTeamsReadQueryOptions(String(team.id))) });

  const list = () => {
    if (teams.isPending) return <TeamTableSkeleton />;
    if (teams.isError) {
      return <ListError error={teams.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void teams.refetch()} />;
    }
    if (shown.length === 0) {
      return <p className={kit.plainEmpty}>{values.search ? "Ничего не нашли. Попробуйте другое название." : "Команд пока нет."}</p>;
    }
    return (
      <div aria-busy={teams.isFetching}>
        <TeamTable
          rows={shown.map((team, index) => ({ team, detail: details[index]?.data, loading: details[index]?.isPending ?? true }))}
          footer={<PortalPager page={page} count={teams.data.count} onPage={setPage} />}
        />
      </div>
    );
  };

  return (
    <>
      <Toolbar>
        <PillSearch label="Поиск" placeholder="Название команды" value={values.search} onSearch={(search) => set({ search })} />
      </Toolbar>
      {list()}
    </>
  );
};

export default TeamsAdmin;
