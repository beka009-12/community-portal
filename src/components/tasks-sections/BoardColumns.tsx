"use client";

import { type FC, useState } from "react";
import {
  type Announcements,
  closestCenter,
  closestCorners,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  DragOverlay,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  type UniqueIdentifier,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { getMeTasksListQueryKey } from "@/src/api/generated/endpoints/tasks/tasks";
import { type TaskList, TaskListStatus } from "@/src/api/generated/models";
import {
  orderBetween,
  patchTask,
  type TaskColumnData,
  taskColumnKey,
  type TaskFilters,
  tasksKey,
  withoutTask,
  withTaskAt,
} from "@/src/api/tasks";
import type { ITaskAccess } from "@/src/lib/tasks";
import form from "@/src/ui/form/form.module.scss";
import { TaskCardPreview } from "./TaskCard";
import TaskColumn, { columnId } from "./TaskColumn";
import scss from "./Tasks.module.scss";

type BoardTask = TaskList & { id: number };

const STATUSES = Object.values(TaskListStatus);

interface IMove {
  task: BoardTask;
  from: TaskListStatus;
  to: TaskListStatus;
  // Position in the target column without the moved card.
  index: number;
  order: number;
}

interface IBoardColumnsProps {
  projectId: number;
  filters: TaskFilters;
  access: ITaskAccess;
}

const SCREEN_READER = {
  draggable: "Чтобы перенести задачу, нажмите пробел, двигайте её стрелками и нажмите пробел ещё раз. Escape отменяет перенос.",
};

// The four columns and drag-and-drop between them. A drop lands where the
// card was let go: its new `order` sits between its new neighbours, so it
// takes one PATCH (API.md), and the cache moves the card before the answer.
const BoardColumns: FC<IBoardColumnsProps> = ({ projectId, filters, access }) => {
  const queryClient = useQueryClient();
  const choices = useChoices();
  const [dragged, setDragged] = useState<BoardTask | null>(null);
  const [overStatus, setOverStatus] = useState<TaskListStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Dropped in another column, not yet moved in the cache (onMutate waits for
  // the running fetches to stop): hidden, so it doesn't flash back in its old
  // column before jumping to the new one.
  const [landing, setLanding] = useState<number | null>(null);
  const sensors = useSensors(
    // A few pixels first, so a click on the title still opens the task.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // A long press: a quick swipe still scrolls the board.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const columnTasks = (status: TaskListStatus): BoardTask[] =>
    (queryClient.getQueryData<TaskColumnData>(taskColumnKey(projectId, status, filters))?.pages ?? []).flatMap((page) =>
      page.results.flatMap((task) => (task.id === undefined ? [] : [{ ...task, id: task.id }])),
    );

  // A card id is the task's number; a column's is "column:<status>".
  const locate = (id: UniqueIdentifier) => {
    if (typeof id === "number") {
      for (const status of STATUSES) {
        const index = columnTasks(status).findIndex((task) => task.id === id);
        if (index >= 0) return { status, index, task: columnTasks(status)[index] };
      }
      return undefined;
    }
    const status = STATUSES.find((value) => columnId(value) === id);
    return status ? { status, index: undefined, task: undefined } : undefined;
  };

  const move = useMutation({
    mutationFn: ({ task, from, to, order }: IMove) =>
      patchTask(projectId, task.id, from === to ? { order } : { status: to, order }),
    onMutate: async ({ task, from, to, index, order }) => {
      setError(null);
      await queryClient.cancelQueries({ queryKey: tasksKey(projectId) });
      queryClient.setQueryData<TaskColumnData>(taskColumnKey(projectId, from, filters), (data) => data && withoutTask(data, task.id));
      queryClient.setQueryData<TaskColumnData>(
        taskColumnKey(projectId, to, filters),
        (data) => data && withTaskAt(data, index, { ...task, status: to, order }),
      );
      setLanding(null);
    },
    // E.g. 403 "Менять можно только свои задачи": the refetch puts it back.
    onError: (failure) => {
      setLanding(null);
      setError(toFormFailure(failure, []).message ?? null);
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
        queryClient.invalidateQueries({ queryKey: getMeTasksListQueryKey() }),
      ]),
  });

  // The pointer picks the column; inside it, the nearest card. Plain
  // closestCorners takes the top of a column for the column itself, and the
  // card would land at the end instead of the top.
  const collision: CollisionDetection = (args) => {
    const hits = pointerWithin(args);
    const column = (hits.length > 0 ? hits : rectIntersection(args)).find((hit) => typeof hit.id === "string");
    const status = column && locate(column.id)?.status;
    // The keyboard has no pointer: its moves come from sortableKeyboardCoordinates.
    if (!column || !status) return closestCorners(args);
    const cards = args.droppableContainers.filter((container) => locate(container.id)?.status === status && typeof container.id === "number");
    return cards.length > 0 ? closestCenter({ ...args, droppableContainers: cards }) : [column];
  };

  const handleDragStart = ({ active }: DragStartEvent) => setDragged(locate(active.id)?.task ?? null);

  const handleDragOver = ({ over }: DragOverEvent) => setOverStatus(over ? (locate(over.id)?.status ?? null) : null);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    setOverStatus(null);
    const source = locate(active.id);
    const target = over ? locate(over.id) : undefined;
    if (!source?.task || source.index === undefined || !over || !target) return;

    // Same column: the card takes the place of the one it's over, as the
    // shifting cards show. Another column: before or after that card, by
    // which half it's dropped on. An empty column: its only card.
    const rest = columnTasks(target.status).filter((task) => task.id !== source.task.id);
    const dropped = active.rect.current.translated;
    const lower = Boolean(dropped && dropped.top + dropped.height / 2 > over.rect.top + over.rect.height / 2);
    const index =
      target.index === undefined ? rest.length : target.status === source.status ? target.index : target.index + (lower ? 1 : 0);
    if (target.status === source.status && index === source.index) return;

    const above = rest[index - 1];
    const below = rest[index];
    const order = orderBetween(above && (above.order ?? 0), below && (below.order ?? 0));
    if (target.status !== source.status) setLanding(source.task.id);
    move.mutate({ task: source.task, from: source.status, to: target.status, index, order });
  };

  const titleOf = (id: UniqueIdentifier): string => {
    const found = locate(id);
    if (found?.task) return `«${found.task.title}»`;
    return found ? `колонка «${choiceLabel(choices.data?.task_statuses, found.status)}»` : "";
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Взяли задачу ${titleOf(active.id)}.`,
    onDragOver: ({ over }) => (over ? `Над: ${titleOf(over.id)}.` : "Вне колонок."),
    onDragEnd: ({ over }) => (over ? `Задача перенесена: ${titleOf(over.id)}.` : "Задача осталась на месте."),
    onDragCancel: () => "Перенос отменён, задача на месте.",
  };

  return (
    <>
      {error && (
        <p role="alert" className={form.alert}>
          {error}
        </p>
      )}
      <DndContext
        id="task-board"
        sensors={sensors}
        collisionDetection={collision}
        // The source card drops out of its column mid-drag (TaskCard): the
        // columns' boxes are measured again as they change.
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        accessibility={{ announcements, screenReaderInstructions: SCREEN_READER }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={() => {
          setDragged(null);
          setOverStatus(null);
        }}
      >
        <div className={scss.board} data-dragging={dragged ? "" : undefined}>
          {STATUSES.map((status) => (
            <TaskColumn
              key={status}
              projectId={projectId}
              status={status}
              title={choiceLabel(choices.data?.task_statuses, status)}
              filters={filters}
              access={access}
              highlight={overStatus === status}
              landing={landing}
            />
          ))}
        </div>
        {/* Into another column: no flight back to the old place, the card
            appears where it was dropped. */}
        <DragOverlay dropAnimation={landing === null ? undefined : null}>
          {dragged && <TaskCardPreview task={dragged} projectId={projectId} />}
        </DragOverlay>
      </DndContext>
    </>
  );
};

export default BoardColumns;
