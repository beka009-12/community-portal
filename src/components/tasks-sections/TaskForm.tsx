"use client";

import { type FC, useRef } from "react";
import { choiceLabel, useChoices } from "@/src/api/choices";
import {
  getMeTasksListQueryKey,
  getProjectsTasksLabelsListQueryKey,
  getProjectsTasksReadQueryKey,
  projectsTasksCreate,
} from "@/src/api/generated/endpoints/tasks/tasks";
import {
  type ProjectMember,
  type TaskDetail,
  TaskDetailPriority,
  TaskDetailStatus,
  TaskDetailType,
} from "@/src/api/generated/models";
import { endOfColumn, patchTask, type TaskPatch, tasksKey, useTaskLabels } from "@/src/api/tasks";
import { displayName } from "@/src/lib/people";
import { parseTask, TASK_FIELDS, type TaskValues } from "@/src/lib/validation/task";
import Field from "@/src/ui/form/Field";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import scss from "@/src/ui/form/form.module.scss";
import LabelsField from "./LabelsField";

interface ITaskFormProps {
  projectId: number;
  // The assignee can only be someone from the project (API.md).
  members: readonly ProjectMember[];
  // No task: a new one.
  task?: TaskDetail & { id: number };
  onDone: (id: number | undefined) => void;
}

const sameLabels = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((label, index) => label === b[index]);

// Only what changed goes: each field sent is a line in the task's history.
const changesOf = (task: TaskDetail, values: TaskValues): TaskPatch => {
  const patch: TaskPatch = {};
  if (values.title !== task.title) patch.title = values.title;
  if (values.description !== (task.description ?? "")) patch.description = values.description;
  if (values.status !== task.status) patch.status = values.status;
  if (values.priority !== task.priority) patch.priority = values.priority;
  if (values.type !== task.type) patch.type = values.type;
  if (values.assignee_id !== (task.assignee?.id ?? null)) patch.assignee_id = values.assignee_id;
  if (values.due_date !== (task.due_date ?? null)) patch.due_date = values.due_date;
  if (!sameLabels(values.labels, task.labels ?? [])) patch.labels = values.labels;
  return patch;
};

const TaskForm: FC<ITaskFormProps> = ({ projectId, members, task, onDone }) => {
  const choices = useChoices();
  const labels = useTaskLabels(projectId);
  const savedId = useRef<number | undefined>(undefined);

  const { ref, handleSubmit, pending, errors, message, id, control } = useDialogForm({
    fields: TASK_FIELDS,
    parse: parseTask,
    save: async (values: TaskValues) => {
      if (task) {
        const patch = changesOf(task, values);
        // A status change from here also moves the card to the end of its new column.
        if (patch.status) patch.order = await endOfColumn(projectId, patch.status);
        if (Object.keys(patch).length > 0) await patchTask(projectId, task.id, patch);
        savedId.current = task.id;
      } else {
        const order = await endOfColumn(projectId, values.status);
        savedId.current = (await projectsTasksCreate(String(projectId), { ...values, order })).id;
      }
    },
    onDone: () => onDone(savedId.current),
    invalidate: [
      tasksKey(projectId),
      getProjectsTasksLabelsListQueryKey(String(projectId)),
      getMeTasksListQueryKey(),
      ...(task ? [getProjectsTasksReadQueryKey(String(projectId), String(task.id))] : []),
    ],
  });

  return (
    <form ref={ref} className={scss.grid} onSubmit={handleSubmit} noValidate>
      <Field label="Название" htmlFor={id("title")} required error={errors.title} full>
        <input {...control("title")} defaultValue={task?.title} autoFocus={!task} />
      </Field>
      <Field label="Тип" htmlFor={id("type")} required error={errors.type}>
        <span className={scss.select}>
          <select {...control("type")} defaultValue={task?.type ?? TaskDetailType.Task}>
            {Object.values(TaskDetailType).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.task_types, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <Field label="Приоритет" htmlFor={id("priority")} required error={errors.priority}>
        <span className={scss.select}>
          <select {...control("priority")} defaultValue={task?.priority ?? TaskDetailPriority.Medium}>
            {Object.values(TaskDetailPriority).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.task_priorities, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <Field label="Статус" htmlFor={id("status")} required error={errors.status}>
        <span className={scss.select}>
          <select {...control("status")} defaultValue={task?.status ?? TaskDetailStatus.To_do}>
            {Object.values(TaskDetailStatus).map((value) => (
              <option key={value} value={value}>
                {choiceLabel(choices.data?.task_statuses, value)}
              </option>
            ))}
          </select>
        </span>
      </Field>
      <Field label="Исполнитель" htmlFor={id("assignee_id")} error={errors.assignee_id}>
        <span className={scss.select}>
          <select {...control("assignee_id")} defaultValue={task?.assignee?.id ?? ""}>
            <option value="">Не назначен</option>
            {members.map(({ user }) =>
              user?.id === undefined ? null : (
                <option key={user.id} value={user.id}>
                  {displayName(user) || "Без имени"}
                </option>
              ),
            )}
          </select>
        </span>
      </Field>
      <Field label="Срок" htmlFor={id("due_date")} error={errors.due_date}>
        <input {...control("due_date")} type="date" defaultValue={task?.due_date ?? ""} />
      </Field>
      <Field
        label="Метки"
        htmlFor={id("labels")}
        error={errors.labels}
        hint="Enter или запятая — добавить метку. До 10 меток."
        full
      >
        <LabelsField control={control("labels")} defaultValue={task?.labels ?? []} suggestions={labels.data ?? []} />
      </Field>
      <Field label="Описание" htmlFor={id("description")} error={errors.description} full>
        <textarea {...control("description")} rows={6} defaultValue={task?.description} />
      </Field>
      <FormActions submitLabel={task ? "Сохранить" : "Создать задачу"} pending={pending} error={message} />
    </form>
  );
};

export default TaskForm;
