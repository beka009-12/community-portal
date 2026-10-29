"use client";

import type { FC } from "react";
import { useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { getProjectsTasksListQueryOptions } from "@/src/api/generated/endpoints/tasks/tasks";
import { TaskListStatus } from "@/src/api/generated/models";
import SplitBar, { type BarTone } from "@/src/components/portal/SplitBar";
import { formatCount } from "@/src/components/portal/StatCards";
import kit from "@/src/components/portal/Kit.module.scss";

// The board's columns, left to right, from waiting to done.
const TASK_COLUMNS: { status: TaskListStatus; tone: BarTone }[] = [
  { status: TaskListStatus.To_do, tone: "quiet" },
  { status: TaskListStatus.In_progress, tone: "tint" },
  { status: TaskListStatus.Review, tone: "accent" },
  { status: TaskListStatus.Done, tone: "ink" },
];

interface IProjectProgressProps {
  projectId: number;
}

// How far the project is: done out of all, and a bar over the board's
// columns. Page 1 of each column carries its count.
const ProjectProgress: FC<IProjectProgressProps> = ({ projectId }) => {
  const choices = useChoices();
  const columns = useQueries({
    queries: TASK_COLUMNS.map(({ status }) => getProjectsTasksListQueryOptions(String(projectId), { status })),
  });
  const counts = columns.map((query) => query.data?.count);
  const done = counts.at(-1);
  const total = counts.every((count) => count !== undefined)
    ? counts.reduce<number>((sum, count) => sum + (count ?? 0), 0)
    : undefined;
  const share = total && done !== undefined ? `, ${Math.round((done / total) * 100)}%` : "";

  return (
    <>
      <div className={kit.lead}>
        <span className={kit.number}>{formatCount(done)}</span>
        <small>{total === undefined ? "из …" : `из ${formatCount(total)} готово${share}`}</small>
      </div>
      <SplitBar
        label="Задачи по колонкам доски"
        parts={TASK_COLUMNS.map(({ status, tone }, index) => ({
          label: choiceLabel(choices.data?.task_statuses, status),
          value: counts[index],
          tone,
        }))}
      />
    </>
  );
};

export default ProjectProgress;
