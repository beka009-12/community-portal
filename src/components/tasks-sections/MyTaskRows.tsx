"use client";

import type { FC, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import type { MyTask } from "@/src/api/generated/models";
import { mediaUrl } from "@/src/lib/media";
import { formatDayShort } from "@/src/lib/resume-format";
import { isOverdue, taskHref } from "@/src/lib/tasks";
import { PriorityGlyph, StatusGlyph, TypeGlyph } from "./TaskGlyphs";
import TaskLabels, { labelStyle } from "./TaskLabels";
import scss from "./Tasks.module.scss";

interface IProjectAvatarProps {
  name: string;
  image?: string | null;
}

// The project's cover, or its first letter on a plate of the label hue its
// name gets, so a project keeps one colour in the filter and in the rows.
export const ProjectAvatar: FC<IProjectAvatarProps> = ({ name, image }) => {
  const src = mediaUrl(image);
  if (src) return <Image src={src} alt="" width={20} height={20} unoptimized className={scss.projectAvatar} />;
  return (
    <span className={scss.projectAvatar} style={labelStyle(name)} aria-hidden="true">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
};

interface IMyTaskRowsProps {
  tasks: MyTask[];
  empty: string;
  // Off when every row is from one project: the column would repeat it.
  showProject: boolean;
  // Project covers by id, from GET me/.
  images?: ReadonlyMap<number, string | undefined>;
  // Under the table, inside the card: the pager.
  footer?: ReactNode;
}

// A tracker-style table: type, task, project, column, priority, due date.
// The title is the row's one link, stretched over the row, so the whole row
// opens the task and the labels stay plain text inside it. The roles are
// explicit: a narrow card re-flows the cells, and some readers drop table
// semantics once `display` changes.
const MyTaskRows: FC<IMyTaskRowsProps> = ({ tasks, empty, showProject, images, footer }) => {
  const choices = useChoices();
  return (
    <div className={scss.mine}>
      {tasks.length === 0 ? (
        <p className={scss.mineEmpty}>{empty}</p>
      ) : (
        <table className={scss.mineTable} role="table" data-project={showProject || undefined}>
          <thead role="rowgroup">
            <tr role="row">
              <th role="columnheader" scope="col" className={scss.mineTypeCol}>
                <span className={scss.mineTypeName}>Тип</span>
              </th>
              <th role="columnheader" scope="col">
                Задача
              </th>
              {showProject && (
                <th role="columnheader" scope="col" className={scss.mineProjectCol}>
                  Проект
                </th>
              )}
              <th role="columnheader" scope="col" className={scss.mineStatusCol}>
                Статус
              </th>
              <th role="columnheader" scope="col" className={scss.minePriorityCol}>
                Приоритет
              </th>
              <th role="columnheader" scope="col" className={scss.mineDueCol}>
                Срок
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {tasks.map((task) => {
              const late = isOverdue(task.due_date, task.status);
              const project = task.project;
              const avatar = project && (
                <ProjectAvatar name={project.name} image={project.id === undefined ? null : images?.get(project.id)} />
              );
              return (
                <tr key={task.id ?? task.title} role="row" data-status={task.status}>
                  <td role="cell" className={scss.mineType}>
                    <TypeGlyph type={task.type} />
                    <span className={scss.mineTypeName}>{choiceLabel(choices.data?.task_types, task.type)}</span>
                  </td>
                  <td role="cell" className={scss.mineTitle}>
                    <Link href={taskHref(project?.id, task.id)} className={scss.mineLink}>
                      {task.title}
                    </Link>
                    <span className={scss.mineWhere}>
                      {showProject && project && (
                        <span className={scss.mineWhereProject}>
                          {avatar}
                          {project.name}
                        </span>
                      )}
                      <TaskLabels labels={task.labels ?? []} />
                    </span>
                  </td>
                  {showProject && (
                    <td role="cell" className={scss.mineProject}>
                      {project && (
                        <span className={scss.mineProjectName}>
                          {avatar}
                          <span title={project.name}>{project.name}</span>
                        </span>
                      )}
                    </td>
                  )}
                  <td role="cell">
                    <span className={scss.lozenge} data-status={task.status}>
                      <StatusGlyph status={task.status} size={14} />
                      {choiceLabel(choices.data?.task_statuses, task.status)}
                    </span>
                  </td>
                  <td role="cell">
                    <span className={`${scss.minePriority} ${task.priority === "Critical" ? scss.mineCritical : ""}`}>
                      <PriorityGlyph priority={task.priority} />
                      {choiceLabel(choices.data?.task_priorities, task.priority)}
                    </span>
                  </td>
                  <td role="cell" className={`${scss.mineDue} ${late ? scss.mineLate : ""}`}>
                    {task.due_date ? formatDayShort(task.due_date) : "Без срока"}
                    {late && <small>просрочена</small>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <div className={scss.mineFoot}>{footer}</div>
    </div>
  );
};

export default MyTaskRows;
