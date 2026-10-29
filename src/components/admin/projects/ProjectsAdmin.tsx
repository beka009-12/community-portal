"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getProjectsListQueryOptions, useProjectsList } from "@/src/api/generated/endpoints/projects/projects";
import { ProjectListStatus } from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import { useAllTeams } from "@/src/api/teams";
import PortalPager from "@/src/components/portal/PortalPager";
import CoverGrid from "@/src/components/portal/CoverGrid";
import { FilterPills, PillSearch, SelectPill, Toolbar } from "@/src/components/portal/Toolbar";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import ListError from "../ListError";
import { useListParams } from "../use-list-params";

const FILTERS = ["search", "status", "team"] as const;
const STATUSES = Object.values(ProjectListStatus);
const ALL = "all";

const ProjectsAdmin: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const stats = useStats();
  const teams = useAllTeams();
  const projects = useProjectsList(
    {
      search: values.search || undefined,
      status: values.status || undefined,
      team: values.team || undefined,
      page: page > 1 ? page : undefined,
    },
    { query: { placeholderData: keepPreviousData } },
  );
  const counts = useQueries({ queries: STATUSES.map((status) => getProjectsListQueryOptions({ status })) });
  const filtered = Object.values(values).some(Boolean);
  const current = values.status === "" ? ALL : STATUSES.find((status) => status === values.status) ?? null;

  const list = () => {
    if (projects.isPending) return <FormSkeleton rows={6} />;
    if (projects.isError) {
      return (
        <ListError error={projects.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void projects.refetch()} />
      );
    }
    return (
      <div aria-busy={projects.isFetching}>
        <CoverGrid
          items={projects.data.results.map((project) => ({
            key: project.id ?? project.name,
            href: `/admin/projects/${project.id}`,
            title: project.name,
            image: project.image,
            tag: choiceLabel(choices.data?.project_statuses, project.status) || undefined,
            caption: [project.team?.name ?? "Без команды", project.category].filter(Boolean).join(" · "),
          }))}
          empty={filtered ? "Ничего не нашли. Измените поиск или фильтры." : "Проектов пока нет."}
        />
        <PortalPager bare page={page} count={projects.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <Toolbar>
        <FilterPills
          label="Статус проекта"
          value={current}
          options={[
            { value: ALL, label: "Все", count: stats.data?.projects_count },
            ...STATUSES.map((status, index) => ({
              value: status,
              label: choiceLabel(choices.data?.project_statuses, status),
              count: counts[index]?.data?.count,
            })),
          ]}
          onChange={(status) => set({ status: status === ALL ? "" : status })}
        />
        <PillSearch label="Поиск" placeholder="Название" value={values.search} onSearch={(search) => set({ search })} />
        <SelectPill
          label="Команда"
          value={values.team}
          allLabel="Все команды"
          options={(teams.data ?? []).flatMap((team) => (team.id === undefined ? [] : [{ value: String(team.id), label: team.name }]))}
          onChange={(team) => set({ team })}
        />
      </Toolbar>
      {list()}
    </>
  );
};

export default ProjectsAdmin;
