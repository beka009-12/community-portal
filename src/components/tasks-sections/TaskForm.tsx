"use client";

import { type FC, type ReactNode, useRef } from "react";
import { type Choice, enumOptions, useChoices } from "@/src/api/choices";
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
import kit from "@/src/components/portal/Kit.module.scss";
import { displayName } from "@/src/lib/people";
import { parseTask, TASK_FIELDS, type TaskValues } from "@/src/lib/validation/task";
import FormActions from "@/src/ui/form/FormActions";
import { useDialogForm } from "@/src/ui/form/use-dialog-form";
import form from "@/src/ui/form/form.module.scss";
import Select from "@/src/ui/Select";
import LabelsField from "./LabelsField";
import scss from "./TaskForm.module.scss";

interface ITaskFormProps {
  projectId: number;
  // The assignee can only be someone from the project (API.md).
  members: readonly ProjectMember[];
  // No task: a new one.
  task?: TaskDetail & { id: number };
  onDone: (id: number | undefined) => void;
}

interface IControl {
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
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

interface IErrorProps {
  control: IControl;
  error?: string;
  className?: string;
}

const FieldError: FC<IErrorProps> = ({ control, error, className = "" }) =>
  error ? (
    <p id={`${control.id}-error`} className={`${form.error} ${className}`}>
      {error}
    </p>
  ) : null;

interface IPropProps {
  label: string;
  control: IControl;
  error?: string;
  // A radio group has no one control to point a <label> at.
  group?: boolean;
  top?: boolean;
  children: ReactNode;
}

// A row of «О задаче»: the name on the left, the value on the right.
const Prop: FC<IPropProps> = ({ label, control, error, group = false, top = false, children }) => (
  <div className={`${scss.prop} ${top ? scss.propTop : ""}`}>
    {group ? (
      <span id={`${control.id}-label`} className={scss.propLabel}>
        {label}
      </span>
    ) : (
      <label htmlFor={control.id} className={scss.propLabel}>
        {label}
      </label>
    )}
    {children}
    <FieldError control={control} error={error} className={scss.propError} />
  </div>
);

interface ISegmentsProps {
  control: IControl;
  options: readonly Choice[];
  defaultValue: string;
}

const Segments: FC<ISegmentsProps> = ({ control, options, defaultValue }) => (
  <div
    role="radiogroup"
    aria-labelledby={`${control.id}-label`}
    aria-describedby={control["aria-describedby"]}
    className={scss.segments}
  >
    {options.map((option) => (
      <label key={option.value} className={scss.segment}>
        <input type="radio" name={control.name} value={option.value} defaultChecked={option.value === defaultValue} />
        <span>{option.label}</span>
      </label>
    ))}
  </div>
);

const TaskForm: FC<ITaskFormProps> = ({ projectId, members, task, onDone }) => {
  const choices = useChoices();
  const labels = useTaskLabels(projectId);
  const savedId = useRef<number | undefined>(undefined);

  const { ref, handleSubmit, pending, errors, message, control } = useDialogForm({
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

  const title = control("title");
  const description = control("description");

  return (
    <form ref={ref} className={scss.form} onSubmit={handleSubmit} noValidate>
      <div className={scss.what}>
        <div className={scss.sheet}>
          <label htmlFor={title.id} className={kit.srOnly}>
            Название
          </label>
          <input
            {...title}
            className={scss.title}
            defaultValue={task?.title}
            placeholder="Название задачи"
            autoFocus={!task}
          />
          <label htmlFor={description.id} className={kit.srOnly}>
            Описание
          </label>
          <textarea
            {...description}
            className={scss.body}
            rows={5}
            defaultValue={task?.description}
            placeholder="Что сделать и как понять, что готово"
          />
        </div>
        <FieldError control={title} error={errors.title} />
        <FieldError control={description} error={errors.description} />
      </div>
      <div className={scss.props}>
        <Prop label="Статус" control={control("status")} error={errors.status} group>
          <Segments
            control={control("status")}
            options={enumOptions(TaskDetailStatus, choices.data?.task_statuses)}
            defaultValue={task?.status ?? TaskDetailStatus.To_do}
          />
        </Prop>
        <Prop label="Тип" control={control("type")} error={errors.type} group>
          <Segments
            control={control("type")}
            options={enumOptions(TaskDetailType, choices.data?.task_types)}
            defaultValue={task?.type ?? TaskDetailType.Task}
          />
        </Prop>
        <Prop label="Приоритет" control={control("priority")} error={errors.priority} group>
          <Segments
            control={control("priority")}
            options={enumOptions(TaskDetailPriority, choices.data?.task_priorities)}
            defaultValue={task?.priority ?? TaskDetailPriority.Medium}
          />
        </Prop>
        <Prop label="Исполнитель" control={control("assignee_id")} error={errors.assignee_id}>
          <Select
            {...control("assignee_id")}
            className={scss.control}
            defaultValue={String(task?.assignee?.id ?? "")}
            options={[
              { value: "", label: "Не назначен" },
              ...members.flatMap(({ user }) =>
                user?.id === undefined ? [] : [{ value: String(user.id), label: displayName(user) || "Без имени" }],
              ),
            ]}
          />
        </Prop>
        <Prop label="Срок" control={control("due_date")} error={errors.due_date}>
          <input {...control("due_date")} type="date" className={scss.input} defaultValue={task?.due_date ?? ""} />
        </Prop>
        <Prop label="Метки" control={control("labels")} error={errors.labels} top>
          <LabelsField control={control("labels")} defaultValue={task?.labels ?? []} suggestions={labels.data ?? []} />
        </Prop>
      </div>
      <FormActions submitLabel={task ? "Сохранить" : "Создать задачу"} pending={pending} error={message} />
    </form>
  );
};

export default TaskForm;
