"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, enumOptions, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getMeTasksListQueryOptions,
  getProjectsTasksListQueryOptions,
  useMeTasksList,
  useProjectsTasksList,
} from "@/src/api/generated/endpoints/tasks/tasks";
import { type MyTask, MyTaskPriority, MyTaskStatus, MyTaskType } from "@/src/api/generated/models";
import ListError from "@/src/components/admin/ListError";
import { useListParams } from "@/src/components/admin/use-list-params";
import PortalPager from "@/src/components/portal/PortalPager";
import { FilterPills, PillSearch, SelectPill, Toolbar } from "@/src/components/portal/Toolbar";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import MyTaskRows, { ProjectDot } from "./MyTaskRows";
import scss from "./Tasks.module.scss";
import { StatusGlyph } from "./TaskGlyphs";

const FILTERS = ["project", "status", "priority", "type", "label"] as const;
const STATUSES = Object.values(MyTaskStatus);
const COUNTED = [undefined, ...STATUSES];
const ALL = "all";
// Past this many projects the pills would wrap into a wall: a select instead.
const PROJECT_PILLS_MAX = 5;

// me/tasks/: tasks assigned to me in the projects I'm still in (API.md). It
// has no project filter, so one project is that project's board list
// narrowed to me as the assignee: the server still pages and counts it.
const MyTasks: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const me = useMeRead();
  const projects = me.data?.projects ?? [];
  const meId = me.data?.id === undefined ? undefined : String(me.data.id);
  const selected = projects.find((project) => String(project.id) === values.project);
  // A project from the URL waits for me/; one I'm not in falls back to all.
  const scoped = values.project !== "" && (me.isPending || selected !== undefined);
  const projectId = selected === undefined ? "" : String(selected.id);
  const inProject = scoped && selected !== undefined && meId !== undefined;

  const filters = {
    status: values.status || undefined,
    priority: values.priority || undefined,
    type: values.type || undefined,
    label: values.label || undefined,
    page: page > 1 ? page : undefined,
  };
  const mine = useMeTasksList(filters, { query: { enabled: !scoped, placeholderData: keepPreviousData } });
  const inOne = useProjectsTasksList(
    projectId,
    { ...filters, assignee: meId },
    { query: { enabled: inProject, placeholderData: keepPreviousData } },
  );

  // The first count, all my tasks, is also the «all projects» pill's.
  const myCounts = useQueries({
    queries: COUNTED.map((status, index) => ({
      ...getMeTasksListQueryOptions(status ? { status } : undefined),
      enabled: index === 0 || !scoped,
    })),
  });
  const oneCounts = useQueries({
    queries: COUNTED.map((status) => ({
      ...getProjectsTasksListQueryOptions(projectId, { assignee: meId, status }),
      enabled: inProject,
    })),
  });
  const pickProject = projects.length > 1;
  const projectCounts = useQueries({
    queries: projects.map((project) => ({
      ...getProjectsTasksListQueryOptions(String(project.id), { assignee: meId }),
      enabled: pickProject && meId !== undefined,
    })),
  });
  const counts = (scoped ? oneCounts : myCounts).map((query) => query.data?.count);

  const list = scoped ? inOne : mine;
  const tasks: MyTask[] = scoped
    ? (inOne.data?.results ?? []).map((task) => ({ ...task, project: selected && { id: selected.id, name: selected.name } }))
    : (mine.data?.results ?? []);
  // Before me/ answers, the rows themselves tell whether there's more than one.
  const showProject = !scoped && (pickProject || new Set(tasks.map((task) => task.project?.id)).size > 1);
  const filtered = Boolean(values.status || values.priority || values.type || values.label);
  const current = values.status === "" ? ALL : (STATUSES.find((status) => status === values.status) ?? null);

  const empty = () => {
    if (filtered) return "Ничего не нашли. Измените фильтры.";
    if (selected) return `В проекте «${selected.name}» на вас пока нет задач.`;
    return "На вас пока нет задач. Задачи назначают на доске проекта.";
  };

  const table = () => {
    if (list.isPending) return <FormSkeleton rows={6} />;
    if (list.isError) {
      return <ListError error={list.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void list.refetch()} />;
    }
    return (
      <div aria-busy={list.isFetching}>
        <MyTaskRows
          tasks={tasks}
          empty={empty()}
          showProject={showProject}
          footer={<PortalPager page={page} count={list.data.count} onPage={setPage} />}
        />
      </div>
    );
  };

  return (
    <>
      <Toolbar stacked className={scss.myFilters}>
        {pickProject && projects.length <= PROJECT_PILLS_MAX && (
          <FilterPills
            label="Проект"
            value={selected ? projectId : ALL}
            options={[
              { value: ALL, label: "Все проекты", count: myCounts[0]?.data?.count },
              ...projects.map((project, index) => ({
                value: String(project.id),
                label: project.name,
                count: projectCounts[index]?.data?.count,
                icon: <ProjectDot name={project.name} />,
              })),
            ]}
            onChange={(project) => set({ project: project === ALL ? "" : project })}
          />
        )}
        {/* A phone has the column as a select in the row below instead. */}
        <FilterPills
          label="Колонка доски"
          className={scss.statusPills}
          value={current}
          options={[
            { value: ALL, label: "Все", count: counts[0] },
            ...STATUSES.map((status, index) => ({
              value: status,
              label: choiceLabel(choices.data?.task_statuses, status),
              count: counts[index + 1],
              icon: <StatusGlyph status={status} size={16} />,
            })),
          ]}
          onChange={(status) => set({ status: status === ALL ? "" : status })}
        />
        {projects.length > PROJECT_PILLS_MAX && (
          <SelectPill
            label="Проект"
            value={projectId}
            allLabel="Все проекты"
            options={projects.map((project) => ({ value: String(project.id), label: project.name }))}
            onChange={(project) => set({ project })}
          />
        )}
        <PillSearch label="Метка" placeholder="Метка, например backend" value={values.label} onSearch={(label) => set({ label })} />
        {/* One row that scrolls sideways on a phone, before the search. */}
        <div className={scss.selects}>
          <SelectPill
            label="Колонка доски"
            className={scss.statusSelect}
            value={values.status}
            allLabel="Все колонки"
            options={enumOptions(MyTaskStatus, choices.data?.task_statuses)}
            onChange={(status) => set({ status })}
          />
          <SelectPill
            label="Приоритет"
            value={values.priority}
            allLabel="Любой приоритет"
            options={enumOptions(MyTaskPriority, choices.data?.task_priorities)}
            onChange={(priority) => set({ priority })}
          />
          <SelectPill
            label="Тип"
            value={values.type}
            allLabel="Все типы"
            options={enumOptions(MyTaskType, choices.data?.task_types)}
            onChange={(type) => set({ type })}
          />
        </div>
      </Toolbar>
      {table()}
    </>
  );
};

export default MyTasks;
