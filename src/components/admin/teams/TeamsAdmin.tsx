"use client";

import type { FC } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { useTeamsList } from "@/src/api/generated/endpoints/teams/teams";
import PortalPager from "@/src/components/portal/PortalPager";
import CoverGrid from "@/src/components/portal/CoverGrid";
import { PillSearch, Toolbar } from "@/src/components/portal/Toolbar";
import { plural } from "@/src/lib/plural";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import ListError from "../ListError";
import { useListParams } from "../use-list-params";

const FILTERS = ["search"] as const;

const TeamsAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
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
        <CoverGrid
          fit="logo"
          items={teams.data.results.map((team) => {
            const count = team.members_count ?? 0;
            return {
              key: team.id ?? team.name,
              href: `/admin/teams/${team.id}`,
              title: team.name,
              image: team.image,
              caption: count === 0 ? "Пока без участников" : `${count} ${plural(count, "участник", "участника", "участников")}`,
            };
          })}
          empty={values.search ? "Ничего не нашли. Попробуйте другое название." : "Команд пока нет."}
        />
        <PortalPager bare page={page} count={teams.data.count} onPage={setPage} />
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
