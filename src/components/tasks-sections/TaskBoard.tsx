"use client";

import { type FC, useState } from "react";
import { enumOptions, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useProjectsRead } from "@/src/api/generated/endpoints/projects/projects";
import { TaskListType } from "@/src/api/generated/models";
import { useTaskLabels } from "@/src/api/tasks";
import { useListParams } from "@/src/components/admin/use-list-params";
import Missing from "@/src/components/membership/Missing";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { PillSearch, SelectPill, Toolbar } from "@/src/components/portal/Toolbar";
import { roleIn } from "@/src/lib/membership";
import { displayName } from "@/src/lib/people";
import type { ITaskAccess } from "@/src/lib/tasks";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import BoardColumns from "./BoardColumns";
import TaskForm from "./TaskForm";
import scss from "./Tasks.module.scss";

const FILTERS = ["search", "type", "label", "assignee"] as const;

interface ITaskBoardProps {
  projectId: number;
}

// The project's board: a column per status (API.md: a request per column).
// Seen and filled by the project's members and the admin.
const TaskBoard: FC<ITaskBoardProps> = ({ projectId }) => {
  const project = useProjectsRead(projectId);
  const me = useMeRead();
  const choices = useChoices();
  // Only members and the admin may read the board (others get 403).
  const allowed = me.data?.role === "Admin" || roleIn(project.data?.members, me.data?.id) !== undefined;
  const labels = useTaskLabels(projectId, allowed);
  const { values, set } = useListParams(FILTERS);
  const [creating, setCreating] = useState(false);

  const projectHref = `/account/projects/${projectId}`;
  const back = { href: projectHref, label: "О проекте" };
  const header = <PortalHeader area="account" title="Доска задач" back={back} />;
  if (project.isPending || me.isPending) return (<>{header}<FormSkeleton rows={6} /></>);
  if (project.isError || me.isError) {
    return (
      <>
        {header}
        {isNotFound(project.error) ? (
          <Missing text="Такого проекта нет: возможно, его удалили." backHref="/account/projects" backLabel="К моим проектам" />
        ) : (
          <LoadError onRetry={() => void Promise.all([project.refetch(), me.refetch()])} />
        )}
      </>
    );
  }

  const members = project.data.members ?? [];
  const access: ITaskAccess = {
    meId: me.data.id,
    accountRole: me.data.role,
    projectRole: roleIn(members, me.data.id),
  };
  if (!access.projectRole && access.accountRole !== "Admin") {
    return (
      <>
        {header}
        <Missing text="Доска видна только участникам проекта." backHref={projectHref} backLabel="К проекту" />
      </>
    );
  }

  const filters = {
    search: values.search || undefined,
    type: values.type || undefined,
    label: values.label || undefined,
    assignee: values.assignee || undefined,
  };

  return (
    <>
      <PortalHeader
        area="account"
        title={project.data.name}
        // The project page has the same title: a task's back link tells them apart.
        crumb={`Доска · ${project.data.name}`}
        back={back}
        description="Доска задач. Перетащите карточку в другую колонку, чтобы сменить статус. Двигают задачу её исполнитель, тимлид и администратор; автор меняет статус на странице задачи."
        action={
          <button type="button" className={form.button} onClick={() => setCreating(true)}>
            <PlusIcon />
            Новая задача
          </button>
        }
      />
      <Toolbar>
        <PillSearch label="Поиск" placeholder="Название задачи" value={values.search} onSearch={(search) => set({ search })} />
        {/* One row that scrolls sideways on a phone, under the search. */}
        <div className={scss.selects}>
          <SelectPill
            label="Тип"
            value={values.type}
            allLabel="Все типы"
            options={enumOptions(TaskListType, choices.data?.task_types)}
            onChange={(type) => set({ type })}
          />
          <SelectPill
            label="Метка"
            value={values.label}
            allLabel="Все метки"
            options={(labels.data ?? []).map((label) => ({ value: label, label }))}
            onChange={(label) => set({ label })}
          />
          <SelectPill
            label="Исполнитель"
            value={values.assignee}
            allLabel="Все исполнители"
            options={members.flatMap(({ user }) =>
              user?.id === undefined ? [] : [{ value: String(user.id), label: displayName(user) || "Без имени" }],
            )}
            onChange={(assignee) => set({ assignee })}
          />
        </div>
      </Toolbar>
      <BoardColumns projectId={projectId} filters={filters} access={access} />
      <Dialog open={creating} title="Новая задача" size="md" onClose={() => setCreating(false)}>
        <TaskForm
          projectId={projectId}
          members={members}
          // Stays on the board: the new card shows up in its column.
          onDone={() => setCreating(false)}
        />
      </Dialog>
    </>
  );
};

export default TaskBoard;
