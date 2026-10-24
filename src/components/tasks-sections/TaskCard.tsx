"use client";

import type { FC, SyntheticEvent } from "react";
import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { toFormFailure } from "@/src/api/errors";
import { getMeTasksListQueryKey } from "@/src/api/generated/endpoints/tasks/tasks";
import { type TaskList, TaskListStatus } from "@/src/api/generated/models";
import { endOfColumn, patchTask, tasksKey } from "@/src/api/tasks";
import { displayName } from "@/src/lib/people";
import { formatDue, formatLabels, isOverdue, taskHref } from "@/src/lib/tasks";
import form from "@/src/ui/form/form.module.scss";
import { GripIcon } from "@/src/ui/icons";
import scss from "./Tasks.module.scss";

type BoardTask = TaskList & { id: number };

interface ITaskCardBodyProps {
  task: BoardTask;
  projectId: number;
}

// What a card says; also the picture under the pointer while dragging.
const TaskCardBody: FC<ITaskCardBodyProps> = ({ task, projectId }) => {
  const choices = useChoices();
  const due = formatDue(task.due_date, task.status);
  return (
    <>
      {/* draggable={false}: the browser's own link drag would cut the card's drag short. */}
      <Link href={taskHref(projectId, task.id)} className={scss.cardTitle} draggable={false}>
        {task.title}
      </Link>
      <p className={scss.cardMeta}>
        {[choiceLabel(choices.data?.task_types, task.type), choiceLabel(choices.data?.task_priorities, task.priority)]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {task.labels && task.labels.length > 0 && <p className={scss.cardMeta}>{formatLabels(task.labels)}</p>}
      <p className={scss.cardMeta}>{task.assignee ? displayName(task.assignee) || "Без имени" : "Не назначена"}</p>
      {due && <p className={`${scss.cardMeta} ${isOverdue(task.due_date, task.status) ? scss.overdue : ""}`}>{due}</p>}
    </>
  );
};

export const TaskCardPreview: FC<ITaskCardBodyProps> = (props) => (
  <article className={`${scss.card} ${scss.cardLifted}`}>
    <TaskCardBody {...props} />
  </article>
);

// The select keeps its own clicks and keys: they mustn't start a drag.
const keepToSelf = (event: SyntheticEvent) => event.stopPropagation();

interface ITaskCardProps {
  projectId: number;
  task: BoardTask;
  // From canEditTask: without the author (the list doesn't have it), so an
  // author who isn't the assignee moves the task from its card page.
  canMove: boolean;
}

// Dragged by the whole card (a mouse, or a long press on a phone); the grip
// is its keyboard handle. The status select stays as the plain way to move.
const TaskCard: FC<ITaskCardProps> = ({ projectId, task, canMove }) => {
  const choices = useChoices();
  const queryClient = useQueryClient();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    disabled: !canMove,
  });
  // A new status from the select puts the card at the end of that column.
  const move = useMutation({
    mutationFn: async (status: TaskListStatus) =>
      patchTask(projectId, task.id, { status, order: await endOfColumn(projectId, status) }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
        queryClient.invalidateQueries({ queryKey: getMeTasksListQueryKey() }),
      ]),
  });
  const status = task.status ?? TaskListStatus.To_do;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition: transition }}
      className={isDragging ? scss.cardPlaceholder : undefined}
    >
      <article className={`${scss.card} ${canMove ? scss.cardDraggable : ""}`} aria-busy={move.isPending} {...listeners}>
        {canMove && (
          <button
            type="button"
            ref={setActivatorNodeRef}
            className={scss.grip}
            {...attributes}
            aria-label={`Перенести задачу «${task.title}»`}
          >
            <GripIcon />
          </button>
        )}
        <TaskCardBody task={task} projectId={projectId} />
        {canMove && (
          <div className={`${form.field} ${scss.cardStatus}`} onMouseDown={keepToSelf} onTouchStart={keepToSelf} onKeyDown={keepToSelf}>
            <span className={form.select}>
              <select
                aria-label={`Статус задачи «${task.title}»`}
                value={move.isPending && move.variables ? move.variables : status}
                disabled={move.isPending}
                onChange={(event) => {
                  const next = Object.values(TaskListStatus).find((value) => value === event.target.value);
                  if (next) move.mutate(next);
                }}
              >
                {Object.values(TaskListStatus).map((value) => (
                  <option key={value} value={value}>
                    {choiceLabel(choices.data?.task_statuses, value)}
                  </option>
                ))}
              </select>
            </span>
          </div>
        )}
        {move.isError && (
          <p role="alert" className={form.error}>
            {toFormFailure(move.error, []).message}
          </p>
        )}
      </article>
    </li>
  );
};

export default TaskCard;
