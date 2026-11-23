"use client";

import type { FC } from "react";
import { useQueries } from "@tanstack/react-query";
import { getMeTasksListQueryOptions } from "@/src/api/generated/endpoints/tasks/tasks";
import { MyTaskStatus } from "@/src/api/generated/models";
import MonthCalendar from "@/src/components/portal/MonthCalendar";

const OPEN = [MyTaskStatus.To_do, MyTaskStatus.In_progress, MyTaskStatus.Review];

// The cabinet's calendar dots the due dates of the member's open tasks: the
// same queries as the dashboard's task block, so no extra requests. Only
// the first page of each column, plenty for a month view.
const TaskCalendar: FC = () => {
  const columns = useQueries({ queries: OPEN.map((status) => getMeTasksListQueryOptions({ status })) });
  const marks = columns.flatMap((query) =>
    (query.data?.results ?? []).flatMap((task) => (typeof task.due_date === "string" ? [task.due_date] : [])),
  );
  return <MonthCalendar marks={marks} marksNote="Точка — срок вашей задачи." />;
};

export default TaskCalendar;
