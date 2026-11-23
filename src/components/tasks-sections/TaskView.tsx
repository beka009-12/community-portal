"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isForbidden, isNotFound, toError } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useProjectsRead } from "@/src/api/generated/endpoints/projects/projects";
import {
  getMeTasksListQueryKey,
  useProjectsTasksDelete,
  useProjectsTasksRead,
} from "@/src/api/generated/endpoints/tasks/tasks";
import { tasksKey } from "@/src/api/tasks";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import PortalHeader from "@/src/components/portal/PortalHeader";
import kit from "@/src/components/portal/Kit.module.scss";
import { roleIn } from "@/src/lib/membership";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import { boardHref, canDeleteTask, canEditTask, formatDateTime, isOverdue, type ITaskAccess } from "@/src/lib/tasks";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import TaskAttachments, { LINK_TTL_MS } from "./TaskAttachments";
import TaskComments from "./TaskComments";
import TaskForm from "./TaskForm";
import TaskLabels from "./TaskLabels";
import scss from "./Tasks.module.scss";

interface ITaskViewProps {
  projectId: number;
  taskId: number;
}

const TaskView: FC<ITaskViewProps> = ({ projectId, taskId }) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const choices = useChoices();
  const me = useMeRead();
  const project = useProjectsRead(projectId);
  // Refetched before the attachments' signed links expire.
  const task = useProjectsTasksRead(String(projectId), String(taskId), { query: { refetchInterval: LINK_TTL_MS } });
  const remove = useProjectsTasksDelete();
  const [editing, setEditing] = useState(false);

  const board = boardHref(projectId);
  const back = { href: board, label: project.data?.name ? `Доска · ${project.data.name}` : "Доска задач" };
  if (task.isPending || me.isPending || project.isPending) {
    return (<><PortalHeader area="account" title="Задача" back={back} /><FormSkeleton rows={6} /></>);
  }
  if (task.isError || me.isError || project.isError) {
    const error = task.error ?? project.error;
    return (
      <>
        <PortalHeader area="account" title="Задача" back={back} />
        {isNotFound(error) ? (
          <Missing text="Такой задачи нет: возможно, её удалили." backHref={board} backLabel="К доске" />
        ) : isForbidden(error) ? (
          <Missing text="Задачу видят только участники проекта." backHref="/account/projects" backLabel="К моим проектам" />
        ) : (
          <LoadError onRetry={() => void Promise.all([task.refetch(), me.refetch(), project.refetch()])} />
        )}
      </>
    );
  }

  const data = task.data;
  const members = project.data.members ?? [];
  const access: ITaskAccess = {
    meId: me.data.id,
    accountRole: me.data.role,
    projectRole: roleIn(members, me.data.id),
  };
  const canEdit = canEditTask(data, access);
  const refresh = async () => (await task.refetch()).data;
  const overdue = isOverdue(data.due_date, data.status);
  const labels = data.labels ?? [];

  const handleDelete = async () => {
    try {
      await remove.mutateAsync({ projectId: String(projectId), id: String(taskId) });
    } catch (failure) {
      throw toError(failure);
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: tasksKey(projectId) }),
      queryClient.invalidateQueries({ queryKey: getMeTasksListQueryKey() }),
    ]);
    router.replace(board);
  };

  const aside = (
    <Section
      title="О задаче"
      description={canEdit ? undefined : "Менять задачу могут автор, исполнитель, тимлид и администратор."}
    >
      <Facts
        facts={[
          { label: "Статус", value: choiceLabel(choices.data?.task_statuses, data.status) || "Не указан" },
          { label: "Тип", value: choiceLabel(choices.data?.task_types, data.type) || "Не указан" },
          { label: "Приоритет", value: choiceLabel(choices.data?.task_priorities, data.priority) || "Не указан" },
          { label: "Исполнитель", value: data.assignee ? displayName(data.assignee) || "Без имени" : "Не назначен" },
          { label: "Автор", value: data.author ? displayName(data.author) || "Без имени" : "Удалённый аккаунт" },
          {
            label: "Срок",
            value: data.due_date ? (
              <span className={overdue ? scss.overdue : undefined}>
                {formatDay(data.due_date)}
                {overdue ? ", просрочена" : ""}
              </span>
            ) : (
              "Без срока"
            ),
          },
          ...(labels.length > 0
            ? [{ label: "Метки", value: <TaskLabels labels={labels} href={(label) => `${board}?${new URLSearchParams({ label })}`} /> }]
            : []),
        ]}
      />
      {canEdit && (
        <button type="button" className={`${form.button} ${form.buttonGhost} ${kit.wide}`} onClick={() => setEditing(true)}>
          <PencilIcon />
          Изменить задачу
        </button>
      )}
      <Dialog open={editing} title="Изменить задачу" size="md" onClose={() => setEditing(false)}>
        <TaskForm projectId={projectId} members={members} task={{ ...data, id: taskId }} onDone={() => setEditing(false)} />
        {canDeleteTask(access) && (
          <DangerZone text="Задача пропадёт с доски вместе с комментариями и вложениями.">
            <ConfirmButton
              label="Удалить задачу"
              title="Удалить задачу?"
              description="Задача пропадёт с доски вместе с комментариями и вложениями. Восстановить нельзя."
              confirmLabel="Удалить задачу"
              onConfirm={handleDelete}
            />
          </DangerZone>
        )}
      </Dialog>
    </Section>
  );

  return (
    <>
      <PortalHeader
        area="account"
        title={data.title}
        back={back}
        description={data.created_at ? `Создана ${formatDateTime(data.created_at)}` : undefined}
      />
      <Columns aside={aside}>
        <Section title="Описание">
          {data.description ? (
            <p className={scss.descriptionText}>{data.description}</p>
          ) : (
            <p className={kit.plainEmpty}>Описания пока нет.</p>
          )}
        </Section>
        <Section title="Вложения">
          <TaskAttachments
            projectId={projectId}
            taskId={taskId}
            attachments={data.attachments ?? []}
            access={access}
            fetchedAt={task.dataUpdatedAt}
            onRefresh={refresh}
          />
        </Section>
        <Section title="Комментарии">
          <TaskComments projectId={projectId} taskId={taskId} comments={data.comments ?? []} access={access} onChange={refresh} />
        </Section>
      </Columns>
    </>
  );
};

export default TaskView;
