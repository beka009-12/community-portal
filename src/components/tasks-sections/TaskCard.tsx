"use client";

import type { FC } from "react";
import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { choiceLabel, useChoices } from "@/src/api/choices";
import type { TaskList } from "@/src/api/generated/models";
import { useListParams } from "@/src/components/admin/use-list-params";
import { displayName, initials } from "@/src/lib/people";
import { formatDue, isOverdue, taskHref } from "@/src/lib/tasks";
import { GripIcon } from "@/src/ui/icons";
import { labelStyle } from "./TaskLabels";
import scss from "./Tasks.module.scss";

type BoardTask = TaskList & { id: number };

interface ITaskCardBodyProps {
  task: BoardTask;
  projectId: number;
}

const LABEL_FILTER = ["label"] as const;

interface IBoardLabelsProps {
  labels: readonly string[];
}

// A click on a label filters the board by it, a second click clears it.
const BoardLabels: FC<IBoardLabelsProps> = ({ labels }) => {
  const { values, set } = useListParams(LABEL_FILTER);
  return (
    <ul className={scss.labels} aria-label="Метки">
      {labels.map((label) => {
        const active = values.label === label;
        return (
          <li key={label}>
            <button
              type="button"
              className={`${scss.label} ${active ? scss.labelActive : ""}`}
              style={labelStyle(label)}
              aria-pressed={active}
              title={active ? "Показать все задачи" : "Показать задачи с этой меткой"}
              onClick={() => set({ label: active ? "" : label })}
            >
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  );
};

// What a card says; also the picture under the pointer while dragging.
const TaskCardBody: FC<ITaskCardBodyProps> = ({ task, projectId }) => {
  const choices = useChoices();
  const due = formatDue(task.due_date, task.status);
  const labels = task.labels ?? [];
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
      {labels.length > 0 && <BoardLabels labels={labels} />}
      <div className={scss.cardFoot}>
        <span className={scss.assignee}>
          {task.assignee && (
            <span className={scss.initials} aria-hidden="true">
              {initials(task.assignee)}
            </span>
          )}
          {task.assignee ? displayName(task.assignee) || "Без имени" : "Не назначена"}
        </span>
        {due && <span className={isOverdue(task.due_date, task.status) ? scss.overdue : undefined}>{due}</span>}
      </div>
    </>
  );
};

export const TaskCardPreview: FC<ITaskCardBodyProps> = (props) => (
  <article className={`${scss.card} ${scss.cardLifted}`}>
    <TaskCardBody {...props} />
  </article>
);

interface ITaskCardProps {
  projectId: number;
  task: BoardTask;
  // From canEditTask: without the author (the list doesn't have it), so an
  // author who isn't the assignee moves the task from its card page.
  canMove: boolean;
  // Dropped in another column and on its way there: hidden meanwhile.
  landing: boolean;
}

// Dragged by the whole card (a mouse, or a long press on a phone); the grip
// is its keyboard handle. Dragging is the one way to move a card here; the
// task page changes the status too.
const TaskCard: FC<ITaskCardProps> = ({ projectId, task, canMove, landing }) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, over, data } = useSortable({
    id: task.id,
    disabled: !canMove,
  });
  // Over another column (its own droppable or one of its cards) the card has
  // left this one: no faded copy and no gap stay behind. In its own column
  // its slot shows where it will land.
  const home = data.sortable.containerId;
  const away = isDragging && over !== null && over.id !== home && over.data.current?.sortable?.containerId !== home;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition: transition }}
      className={landing || away ? scss.cardAway : isDragging ? scss.cardPlaceholder : undefined}
    >
      <article className={`${scss.card} ${canMove ? scss.cardDraggable : ""}`} {...listeners}>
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
      </article>
    </li>
  );
};

export default TaskCard;
