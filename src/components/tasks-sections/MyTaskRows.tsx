"use client";

import type { FC, ReactNode } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import type { MyTask } from "@/src/api/generated/models";
import { formatDayShort } from "@/src/lib/resume-format";
import { isOverdue, taskHref } from "@/src/lib/tasks";
import { ChevronRightIcon } from "@/src/ui/icons";
import kit from "@/src/components/portal/Kit.module.scss";
import { PriorityGlyph, StatusGlyph } from "./TaskGlyphs";
import TaskLabels from "./TaskLabels";
import scss from "./Tasks.module.scss";

interface IMyTaskRowsProps {
  tasks: MyTask[];
  empty: string;
  // Under the rows, inside the card: the pager.
  footer?: ReactNode;
}

// A row per task across projects: the board column as a pie, what and
// where, then type, priority and due date in the columns the head names.
// Not a <table>: every row is one link to the task.
const MyTaskRows: FC<IMyTaskRowsProps> = ({ tasks, empty, footer }) => {
  const choices = useChoices();
  return (
    <div className={scss.mine}>
      {tasks.length === 0 ? (
        <p className={scss.mineEmpty}>{empty}</p>
      ) : (
        <>
          <div className={scss.mineHead} aria-hidden="true">
            <span>Задача</span>
            <span>Тип</span>
            <span>Приоритет</span>
            <span>Срок</span>
          </div>
          <ul className={scss.mineRows}>
            {tasks.map((task) => {
              const late = isOverdue(task.due_date, task.status);
              return (
                <li key={task.id ?? task.title}>
                  <Link href={taskHref(task.project?.id, task.id)} className={scss.mineRow} data-status={task.status}>
                    <span className={scss.mineStatus}>
                      <StatusGlyph status={task.status} />
                    </span>
                    <span className={scss.mineMain}>
                      <b>{task.title}</b>
                      <span className={kit.srOnly}>{choiceLabel(choices.data?.task_statuses, task.status)}</span>
                      <span className={scss.mineWhere}>
                        {task.project?.name}
                        <TaskLabels labels={task.labels ?? []} />
                      </span>
                    </span>
                    <span className={scss.mineFacts}>
                      <span>
                        <span className={kit.srOnly}>Тип: </span>
                        {choiceLabel(choices.data?.task_types, task.type)}
                      </span>
                      <span className={`${scss.minePriority} ${task.priority === "Critical" ? scss.mineCritical : ""}`}>
                        <PriorityGlyph priority={task.priority} />
                        <span className={kit.srOnly}>Приоритет: </span>
                        {choiceLabel(choices.data?.task_priorities, task.priority)}
                      </span>
                      <span className={`${scss.mineDue} ${late ? scss.mineLate : ""}`}>
                        <span className={kit.srOnly}>Срок: </span>
                        {task.due_date ? formatDayShort(task.due_date) : "Без срока"}
                        {late && <small>просрочена</small>}
                      </span>
                    </span>
                    <span className={scss.mineChevron}>
                      <ChevronRightIcon />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className={scss.mineFoot}>{footer}</div>
    </div>
  );
};

export default MyTaskRows;
