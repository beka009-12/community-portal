"use client";

import type { FC } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeTasksList } from "@/src/api/generated/endpoints/tasks/tasks";
import { MyTaskPriority, MyTaskStatus, MyTaskType } from "@/src/api/generated/models";
import FilterSelect from "@/src/components/admin/FilterSelect";
import ListError from "@/src/components/admin/ListError";
import Pager from "@/src/components/admin/Pager";
import SearchField from "@/src/components/admin/SearchField";
import { useListParams } from "@/src/components/admin/use-list-params";
import admin from "@/src/components/admin/Admin.module.scss";
import LinkList from "@/src/components/membership/LinkList";
import { enumOptions, formatDue, isOverdue, taskHref } from "@/src/lib/tasks";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import TaskLabels from "./TaskLabels";

const FILTERS = ["status", "priority", "type", "label"] as const;

// me/tasks/: tasks assigned to me in the projects I'm still in (API.md).
const MyTasks: FC = () => {
  const { values, page, set, setPage } = useListParams(FILTERS);
  const choices = useChoices();
  const tasks = useMeTasksList(
    {
      status: values.status || undefined,
      priority: values.priority || undefined,
      type: values.type || undefined,
      label: values.label || undefined,
      page: page > 1 ? page : undefined,
    },
    { query: { placeholderData: keepPreviousData } },
  );
  const filtered = Object.values(values).some(Boolean);

  const list = () => {
    if (tasks.isPending) return <FormSkeleton rows={6} />;
    if (tasks.isError) {
      return <ListError error={tasks.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void tasks.refetch()} />;
    }
    return (
      <div aria-busy={tasks.isFetching}>
        <LinkList
          items={tasks.data.results.map((task) => ({
            key: task.id ?? task.title,
            href: taskHref(task.project?.id, task.id),
            title: task.title,
            fallback: task.project?.name,
            meta: [
              task.project?.name ?? "",
              [choiceLabel(choices.data?.task_types, task.type), choiceLabel(choices.data?.task_priorities, task.priority)]
                .filter(Boolean)
                .join(" · "),
              formatDue(task.due_date, task.status),
            ],
            extra: <TaskLabels labels={task.labels ?? []} />,
            tag: choiceLabel(choices.data?.task_statuses, task.status),
            accent: isOverdue(task.due_date, task.status),
          }))}
          empty={filtered ? "Ничего не нашли. Измените фильтры." : "На вас пока нет задач. Задачи назначают на доске проекта."}
        />
        <Pager page={page} count={tasks.data.count} onPage={setPage} />
      </div>
    );
  };

  return (
    <>
      <div className={admin.toolbar}>
        <FilterSelect
          id="tasks-status"
          label="Статус"
          value={values.status}
          allLabel="Все статусы"
          options={enumOptions(MyTaskStatus, choices.data?.task_statuses)}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          id="tasks-priority"
          label="Приоритет"
          value={values.priority}
          allLabel="Любой"
          options={enumOptions(MyTaskPriority, choices.data?.task_priorities)}
          onChange={(priority) => set({ priority })}
        />
        <FilterSelect
          id="tasks-type"
          label="Тип"
          value={values.type}
          allLabel="Все типы"
          options={enumOptions(MyTaskType, choices.data?.task_types)}
          onChange={(type) => set({ type })}
        />
        <SearchField id="tasks-label" label="Метка" placeholder="Например, backend" value={values.label} onSearch={(label) => set({ label })} />
      </div>
      {list()}
    </>
  );
};

export default MyTasks;
