"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { keepPreviousData } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useProjectsList } from "@/src/api/generated/endpoints/projects/projects";
import { ProjectListStatus } from "@/src/api/generated/models";
import { useAllTeams } from "@/src/api/teams";
import LinkList from "@/src/components/membership/LinkList";
import ProjectForm from "@/src/components/projects-sections/ProjectForm";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import FilterSelect from "../FilterSelect";
import ListError from "../ListError";
import Pager from "../Pager";
import SearchField from "../SearchField";
import { useListParams } from "../use-list-params";
import scss from "../Admin.module.scss";

const FILTERS = ["search", "status", "team"] as const;

const ProjectsAdmin: FC = () => {
  const router = useRouter();
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const teams = useAllTeams();
  const [creating, setCreating] = useState(false);
  const projects = useProjectsList(
    {
      search: values.search || undefined,
      status: values.status || undefined,
      team: values.team || undefined,
      page: page > 1 ? page : undefined,
    },
    { query: { placeholderData: keepPreviousData } },
  );
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (projects.isPending) return <FormSkeleton rows={6} />;
    if (projects.isError) {
      return (
        <ListError error={projects.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void projects.refetch()} />
      );
    }
    return (
      <div aria-busy={projects.isFetching}>
        <LinkList
          items={projects.data.results.map((project) => ({
            key: project.id ?? project.name,
            href: `/admin/projects/${project.id}`,
            title: project.name,
            image: project.image,
            meta: [
              [choiceLabel(choices.data?.project_statuses, project.status), project.category].filter(Boolean).join(" · "),
              project.team?.name ?? "Без команды",
            ],
          }))}
          empty={filtered ? "Ничего не нашли. Измените поиск или фильтры." : "Проектов пока нет."}
        />
        <Pager page={page} count={projects.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={scss.toolbar}>
        <SearchField
          id="projects-search"
          label="Поиск"
          placeholder="Название проекта"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          id="projects-status"
          label="Статус"
          value={values.status}
          allLabel="Все статусы"
          options={Object.values(ProjectListStatus).map((value) => ({
            value,
            label: choiceLabel(choices.data?.project_statuses, value),
          }))}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          id="projects-team"
          label="Команда"
          value={values.team}
          allLabel="Все команды"
          options={(teams.data ?? []).flatMap((team) => (team.id === undefined ? [] : [{ value: String(team.id), label: team.name }]))}
          onChange={(team) => set({ team })}
        />
        <button type="button" className={form.button} onClick={() => setCreating(true)}>
          <PlusIcon />
          Новый проект
        </button>
      </div>
      {list()}
      <Dialog open={creating} title="Новый проект" onClose={() => setCreating(false)}>
        <ProjectForm
          withTeam
          onDone={(id) => {
            setCreating(false);
            // Straight to the new project: the roster is filled in there.
            if (id !== undefined) router.push(`/admin/projects/${id}`);
          }}
        />
      </Dialog>
    </>
  );
};

export default ProjectsAdmin;
