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
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import facts from "@/src/components/projects-sections/ProjectView.module.scss";
import { roleIn } from "@/src/lib/membership";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import {
  boardHref,
  canDeleteTask,
  canEditTask,
  formatDateTime,
  isOverdue,
  type ITaskAccess,
} from "@/src/lib/tasks";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import TaskAttachments, { LINK_TTL_MS } from "./TaskAttachments";
import TaskComments from "./TaskComments";
import TaskForm from "./TaskForm";
import TaskHistory from "./TaskHistory";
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
  const back = <BackLink href={board}>Доска задач</BackLink>;
  if (task.isPending || me.isPending || project.isPending) return (<>{back}<FormSkeleton rows={6} /></>);
  if (task.isError || me.isError || project.isError) {
    const error = task.error ?? project.error;
    return (
      <>
        {back}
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

  return (
    <>
      {back}
      <PageHeader
        title={data.title}
        description={[project.data.name, data.created_at ? `создана ${formatDateTime(data.created_at)}` : ""].filter(Boolean).join(" · ")}
      />
      <Section
        title="О задаче"
        description={canEdit ? undefined : "Менять задачу могут автор, исполнитель, тимлид и администратор."}
        action={
          canEdit && (
            <button type="button" className={`${form.smallButton} ${form.smallText}`} onClick={() => setEditing(true)}>
              <PencilIcon />
              Изменить
            </button>
          )
        }
      >
        <dl className={facts.facts}>
          <div>
            <dt>Статус</dt>
            <dd>{choiceLabel(choices.data?.task_statuses, data.status) || "—"}</dd>
          </div>
          <div>
            <dt>Тип</dt>
            <dd>{choiceLabel(choices.data?.task_types, data.type) || "—"}</dd>
          </div>
          <div>
            <dt>Приоритет</dt>
            <dd>{choiceLabel(choices.data?.task_priorities, data.priority) || "—"}</dd>
          </div>
          <div>
            <dt>Исполнитель</dt>
            <dd>{data.assignee ? displayName(data.assignee) || "Без имени" : "Не назначен"}</dd>
          </div>
          <div>
            <dt>Автор</dt>
            <dd>{data.author ? displayName(data.author) || "Без имени" : "Удалённый аккаунт"}</dd>
          </div>
          <div>
            <dt>Срок</dt>
            <dd className={overdue ? scss.overdue : undefined}>
              {data.due_date ? `${formatDay(data.due_date)}${overdue ? " — просрочена" : ""}` : "Без срока"}
            </dd>
          </div>
          {labels.length > 0 && (
            <div>
              <dt>Метки</dt>
              <dd>
                <TaskLabels labels={labels} href={(label) => `${board}?${new URLSearchParams({ label })}`} />
              </dd>
            </div>
          )}
        </dl>
        {data.description && <p className={facts.description}>{data.description}</p>}
        <Dialog open={editing} title="Задача" onClose={() => setEditing(false)}>
          <TaskForm projectId={projectId} members={members} task={{ ...data, id: taskId }} onDone={() => setEditing(false)} />
          {canDeleteTask(access) && (
            <DangerZone text="Задача пропадёт с доски вместе с комментариями и вложениями.">
              <ConfirmButton label="Удалить задачу" confirmLabel="Да, удалить" onConfirm={handleDelete} />
            </DangerZone>
          )}
        </Dialog>
      </Section>
      <Section title="Вложения" description="Картинки, PDF, Word, Excel, TXT и ZIP до 5 МБ. Удаляют автор файла, тимлид и администратор.">
        <TaskAttachments
          projectId={projectId}
          taskId={taskId}
          attachments={data.attachments ?? []}
          access={access}
          fetchedAt={task.dataUpdatedAt}
          onRefresh={refresh}
        />
      </Section>
      <Section title="Комментарии" description="Исполнитель и автор задачи получают уведомление о новом комментарии.">
        <TaskComments projectId={projectId} taskId={taskId} comments={data.comments ?? []} access={access} onChange={refresh} />
      </Section>
      <Section title="История" description="Кто и что поменял в задаче.">
        <TaskHistory history={data.history ?? []} />
      </Section>
    </>
  );
};

export default TaskView;
