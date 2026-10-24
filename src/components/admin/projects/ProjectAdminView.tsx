"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { isNotFound, toError } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getProjectsListQueryKey,
  getProjectsReadQueryKey,
  useProjectsDelete,
  useProjectsMembersCreate,
  useProjectsMembersDelete,
  useProjectsMembersPartialUpdate,
  useProjectsRead,
} from "@/src/api/generated/endpoints/projects/projects";
import { getTeamsReadQueryKey } from "@/src/api/generated/endpoints/teams/teams";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import BoardLink from "@/src/components/tasks-sections/BoardLink";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import ProjectFacts from "@/src/components/projects-sections/ProjectFacts";
import ProjectForm from "@/src/components/projects-sections/ProjectForm";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";

interface IProjectAdminViewProps {
  id: number;
}

const ProjectAdminView: FC<IProjectAdminViewProps> = ({ id }) => {
  const project = useProjectsRead(id);
  const me = useMeRead();
  const router = useRouter();
  const queryClient = useQueryClient();
  const add = useProjectsMembersCreate();
  const remove = useProjectsMembersDelete();
  const setRole = useProjectsMembersPartialUpdate();
  const deleteProject = useProjectsDelete();
  const [editing, setEditing] = useState(false);

  const back = <BackLink href="/admin/projects">Проекты</BackLink>;
  if (project.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (project.isError) {
    return (
      <>
        {back}
        {isNotFound(project.error) ? (
          <Missing text="Такого проекта нет: возможно, его удалили." backHref="/admin/projects" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void project.refetch()} />
        )}
      </>
    );
  }

  const data = project.data;
  const projectId = String(id);
  const teamId = data.team?.id;
  // GET me/ lists the admin's own projects.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getProjectsReadQueryKey(id) }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  const removeProject = async () => {
    try {
      await deleteProject.mutateAsync({ id });
    } catch (error) {
      throw toError(error);
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getProjectsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
      ...(teamId === undefined ? [] : [queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(teamId)) })]),
    ]);
    router.replace("/admin/projects");
  };

  return (
    <>
      {back}
      <PageHeader title={data.name} />
      <Section title="О проекте" description="Тимлиды проекта тоже могут обновлять карточку, кроме команды.">
        <div className={form.stack}>
          <ProjectFacts project={data} teamHref={(team) => `/admin/teams/${team}`} />
          <div>
            <button type="button" className={`${form.button} ${form.buttonGhost}`} onClick={() => setEditing(true)}>
              <PencilIcon />
              Изменить
            </button>
            <Dialog open={editing} title="Проект" onClose={() => setEditing(false)}>
              <ProjectForm project={{ ...data, id }} withTeam onDone={() => setEditing(false)} />
            </Dialog>
          </div>
        </div>
      </Section>
      <Section title="Задачи" description="Доска проекта. Вы видите и меняете все задачи.">
        <div>
          <BoardLink projectId={id} />
        </div>
      </Section>
      <Section title="Состав" description="Тимлидов назначаете вы. Тимлид сам добавляет и убирает обычных участников.">
        <MemberRoster
          members={data.members ?? []}
          meId={me.data?.id}
          // The admin layout lets only the admin in.
          accountRole="Admin"
          canManage
          addTitle="Добавить в проект"
          empty="В проекте пока никого нет."
          onAdd={async (userId) => {
            await add.mutateAsync({ projectId, data: { user_id: userId, role: "Member" } });
            await refresh();
          }}
          onRemove={async (userId) => {
            await remove.mutateAsync({ projectId, userId: String(userId) });
            await refresh();
          }}
          onRoleChange={async (userId, role) => {
            await setRole.mutateAsync({ projectId, userId: String(userId), data: { role } });
            await refresh();
          }}
        />
      </Section>
      <Section title="Удаление" description="Проект пропадёт с витрины и из команды вместе с составом. Восстановить нельзя.">
        <ConfirmButton label="Удалить проект" confirmLabel="Да, удалить" onConfirm={removeProject} />
      </Section>
    </>
  );
};

export default ProjectAdminView;
