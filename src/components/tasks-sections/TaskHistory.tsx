"use client";

import type { FC } from "react";
import { type Choices, choiceLabel, useChoices } from "@/src/api/choices";
import type { TaskHistory as TaskHistoryEntry } from "@/src/api/generated/models";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import { formatDateTime, formatLabels } from "@/src/lib/tasks";
import scss from "./Tasks.module.scss";

const FIELD_LABELS: Record<string, string> = {
  title: "Название",
  status: "Статус",
  priority: "Приоритет",
  type: "Тип",
  labels: "Метки",
  assignee: "Исполнитель",
  due_date: "Срок",
};

// Fields whose values are codes with a label in choices/.
const CHOICE_FIELDS: Record<string, keyof Choices> = {
  status: "task_statuses",
  priority: "task_priorities",
  type: "task_types",
};

// API.md: values are always strings, "" = there was none; labels come
// comma-joined, the assignee as "Имя Фамилия (@login)".
const valueOf = (field: string, value: string | undefined, choices: Choices | undefined): string => {
  if (!value) return "—";
  const choiceKey = CHOICE_FIELDS[field];
  if (choiceKey) return choiceLabel(choices?.[choiceKey], value);
  if (field === "due_date") return formatDay(value);
  if (field === "labels") return formatLabels(value.split(",").map((label) => label.trim()));
  return value;
};

// user: null — the backend did it, e.g. unassigned someone removed from the project.
const whoChanged = ({ user }: TaskHistoryEntry): string => (user ? displayName(user) || "Без имени" : "Система");

interface ITaskHistoryProps {
  history: readonly TaskHistoryEntry[];
}

// Oldest first, as the API sends it: a line per changed field.
const TaskHistory: FC<ITaskHistoryProps> = ({ history }) => {
  const choices = useChoices();
  if (history.length === 0) return <p className={scss.empty}>Задачу ещё не меняли.</p>;

  return (
    <ol className={scss.comments}>
      {history.map((entry, index) => (
        <li key={entry.id ?? index} className={scss.historyEntry}>
          <p>
            {FIELD_LABELS[entry.field] ?? entry.field}: {valueOf(entry.field, entry.old_value, choices.data)} →{" "}
            <b>{valueOf(entry.field, entry.new_value, choices.data)}</b>
          </p>
          <p className={scss.cardMeta}>
            {[whoChanged(entry), formatDateTime(entry.created_at)].filter(Boolean).join(" · ")}
          </p>
        </li>
      ))}
    </ol>
  );
};

export default TaskHistory;
