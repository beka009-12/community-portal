"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import {
  getProjectsListQueryOptions,
  getProjectsReadQueryOptions,
  useProjectsList,
} from "@/src/api/generated/endpoints/projects/projects";
import { ProjectListStatus } from "@/src/api/generated/models";
import { useStats } from "@/src/api/stats";
import { useAllTeams } from "@/src/api/teams";
import { ProjectsSkeleton } from "@/src/components/membership/MineSkeleton";
import ProjectCards from "@/src/components/membership/ProjectCards";
import PortalPager from "@/src/components/portal/PortalPager";
import { FilterPills, PillSearch, SelectPill, Toolbar } from "@/src/components/portal/Toolbar";
import kit from "@/src/components/portal/Kit.module.scss";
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
  // The list has no people: each project's own request brings them, and is
  // the one its page reuses.
  const shown = (projects.data?.results ?? []).flatMap((project) =>
    project.id === undefined ? [] : [{ ...project, id: project.id }],
  );
  const details = useQueries({ queries: shown.map((project) => getProjectsReadQueryOptions(project.id)) });
  const filtered = Object.values(values).some(Boolean);
  const current = values.status === "" ? ALL : STATUSES.find((status) => status === values.status) ?? null;

  const list = () => {
    if (projects.isPending) return <ProjectsSkeleton />;
    if (projects.isError) {
      return (
        <ListError error={projects.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void projects.refetch()} />
      );
    }
    if (shown.length === 0) {
      return <p className={kit.plainEmpty}>{filtered ? "Ничего не нашли. Измените поиск или фильтры." : "Проектов пока нет."}</p>;
    }
    return (
      <div aria-busy={projects.isFetching}>
        <ProjectCards
          projects={shown.map((project, index) => {
            const detail = details[index]?.data;
            return {
              key: project.id,
              href: `/admin/projects/${project.id}`,
              name: project.name,
              image: project.image,
              status: choiceLabel(choices.data?.project_statuses, project.status),
              team: project.team?.name || "Без команды",
              members: detail?.members?.flatMap(({ user }) => (user?.id === undefined ? [] : [user])),
            };
          })}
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
