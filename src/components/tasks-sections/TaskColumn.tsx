"use client";

import type { FC } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { isForbidden } from "@/src/api/errors";
import { type TaskFilters, useTaskColumn } from "@/src/api/tasks";
import { canEditTask, type ITaskAccess } from "@/src/lib/tasks";
import { FormSkeleton } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import TaskCard from "./TaskCard";
import scss from "./Tasks.module.scss";

interface ITaskColumnProps {
  projectId: number;
  status: string;
  title: string;
  filters: TaskFilters;
  access: ITaskAccess;
  // A card is being dragged over this column.
  highlight: boolean;
  // The card dropped into another column, until it's moved there.
  landing: number | null;
}

export const columnId = (status: string): string => `column:${status}`;

// Cards are dropped on each other or on the column itself (its empty space).
const TaskColumn: FC<ITaskColumnProps> = ({ projectId, status, title, filters, access, highlight, landing }) => {
  const column = useTaskColumn(projectId, status, filters);
  const { setNodeRef } = useDroppable({ id: columnId(status) });
  const tasks = (column.data?.pages.flatMap((page) => page.results) ?? []).flatMap((task) =>
    task.id === undefined ? [] : [{ ...task, id: task.id }],
  );
  const count = column.data?.pages[0]?.count;

  const body = () => {
    if (column.isPending) return <FormSkeleton rows={2} />;
    if (column.isError) {
      return (
        <p role="alert" className={form.alert}>
          {isForbidden(column.error) ? "Задачи видят только участники проекта." : "Не удалось загрузить."}
          {!isForbidden(column.error) && (
            <button type="button" className={form.retry} onClick={() => void column.refetch()}>
              Повторить
            </button>
          )}
        </p>
      );
    }
    if (tasks.length === 0) return <p className={scss.empty}>Пусто</p>;
    return (
      <>
        <SortableContext id={columnId(status)} items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
          <ul className={scss.cards}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                projectId={projectId}
                task={task}
                canMove={canEditTask(task, access)}
                landing={landing === task.id}
              />
            ))}
          </ul>
        </SortableContext>
        {column.hasNextPage && (
          <button
            type="button"
            className={form.smallButton}
            disabled={column.isFetchingNextPage}
            aria-busy={column.isFetchingNextPage}
            onClick={() => void column.fetchNextPage()}
          >
            {column.isFetchingNextPage ? "Загружаем…" : "Показать ещё"}
          </button>
        )}
      </>
    );
  };

  return (
    <section
      ref={setNodeRef}
      className={`${scss.column} ${highlight ? scss.columnOver : ""}`}
      aria-label={title}
      aria-busy={column.isFetching}
    >
      <h2 className={scss.columnHead}>
        {title}
        {count !== undefined && <span className={scss.columnCount}>{count}</span>}
      </h2>
      {body()}
    </section>
  );
};

export default TaskColumn;
