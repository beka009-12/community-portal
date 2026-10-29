"use client";

import type { FC } from "react";
import { keepPreviousData, useQueries } from "@tanstack/react-query";
import { choiceLabel, enumOptions, useChoices } from "@/src/api/choices";
import { getMeTasksListQueryOptions, useMeTasksList } from "@/src/api/generated/endpoints/tasks/tasks";
import { MyTaskPriority, MyTaskStatus, MyTaskType } from "@/src/api/generated/models";
import ListError from "@/src/components/admin/ListError";
import { useListParams } from "@/src/components/admin/use-list-params";
import PortalPager from "@/src/components/portal/PortalPager";
import { FilterPills, PillSearch, SelectPill, Toolbar } from "@/src/components/portal/Toolbar";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import MyTaskRows from "./MyTaskRows";
import { StatusGlyph } from "./TaskGlyphs";

const FILTERS = ["status", "priority", "type", "label"] as const;
const STATUSES = Object.values(MyTaskStatus);
const ALL = "all";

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
  const counts = useQueries({
    queries: [undefined, ...STATUSES].map((status) => getMeTasksListQueryOptions(status ? { status } : undefined)),
  });
  const filtered = Object.values(values).some(Boolean);
  const current = values.status === "" ? ALL : STATUSES.find((status) => status === values.status) ?? null;

  const list = () => {
    if (tasks.isPending) return <FormSkeleton rows={6} />;
    if (tasks.isError) {
      return <ListError error={tasks.error} page={page} onFirstPage={() => setPage(1)} onRetry={() => void tasks.refetch()} />;
    }
    return (
      <div aria-busy={tasks.isFetching}>
        <MyTaskRows
          tasks={tasks.data.results}
          empty={filtered ? "Ничего не нашли. Измените фильтры." : "На вас пока нет задач. Задачи назначают на доске проекта."}
          footer={<PortalPager page={page} count={tasks.data.count} onPage={setPage} />}
        />
      </div>
    );
  };

  return (
    <>
      <Toolbar stacked>
        <FilterPills
          label="Колонка доски"
          value={current}
          options={[
            { value: ALL, label: "Все", count: counts[0]?.data?.count },
            ...STATUSES.map((status, index) => ({
              value: status,
              label: choiceLabel(choices.data?.task_statuses, status),
              count: counts[index + 1]?.data?.count,
              icon: <StatusGlyph status={status} size={16} />,
            })),
          ]}
          onChange={(status) => set({ status: status === ALL ? "" : status })}
        />
        <PillSearch label="Метка" placeholder="Метка, например backend" value={values.label} onSearch={(label) => set({ label })} />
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
      </Toolbar>
      {list()}
    </>
  );
};

export default MyTasks;
