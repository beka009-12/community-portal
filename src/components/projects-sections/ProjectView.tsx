"use client";

import { type FC, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isNotFound } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getProjectsReadQueryKey,
  useProjectsMembersCreate,
  useProjectsMembersDelete,
  useProjectsRead,
} from "@/src/api/generated/endpoints/projects/projects";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import { canManageMembers, roleIn } from "@/src/lib/membership";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import BoardLink from "@/src/components/tasks-sections/BoardLink";
import ProjectFacts from "./ProjectFacts";
import ProjectForm from "./ProjectForm";

interface IProjectViewProps {
  id: number;
}

const ProjectView: FC<IProjectViewProps> = ({ id }) => {
  const project = useProjectsRead(id);
  const me = useMeRead();
  const queryClient = useQueryClient();
  const add = useProjectsMembersCreate();
  const remove = useProjectsMembersDelete();
  const [editing, setEditing] = useState(false);

  const back = <BackLink href="/account/projects">Мои проекты</BackLink>;
  if (project.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (project.isError) {
    return (
      <>
        {back}
        {isNotFound(project.error) ? (
          <Missing text="Такого проекта нет: возможно, его удалили." backHref="/account/projects" backLabel="К моим проектам" />
        ) : (
          <LoadError onRetry={() => void project.refetch()} />
        )}
      </>
    );
  }

  const data = project.data;
  const members = data.members ?? [];
  // The project lead edits the card and the roster (API.md); the admin too.
  const role = roleIn(members, me.data?.id);
  const lead = canManageMembers(role, me.data?.role);
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getProjectsReadQueryKey(id) }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  return (
    <>
      {back}
      <PageHeader title={data.name} />
      <Section title="О проекте" description={lead ? "Вы тимлид проекта: карточку обновляете вы." : undefined}>
        <div className={form.stack}>
          <ProjectFacts project={data} teamHref={(teamId) => `/account/teams/${teamId}`} />
          {lead && data.id !== undefined && (
            <div>
              <button type="button" className={`${form.button} ${form.buttonGhost}`} onClick={() => setEditing(true)}>
                <PencilIcon />
                Изменить карточку
              </button>
              <Dialog open={editing} title="Карточка проекта" onClose={() => setEditing(false)}>
                <ProjectForm project={{ ...data, id: data.id }} onDone={() => setEditing(false)} />
              </Dialog>
            </div>
          )}
        </div>
      </Section>
      {(role || me.data?.role === "Admin") && (
        <Section title="Задачи" description="Доска проекта: задачи по статусам, исполнители и сроки.">
          <div>
            <BoardLink projectId={id} />
          </div>
        </Section>
      )}
      <Section
        title="Состав"
        description={lead ? "Вы можете добавлять и убирать участников. Тимлидов назначает администратор." : undefined}
      >
        <MemberRoster
          members={members}
          meId={me.data?.id}
          accountRole={me.data?.role}
          canManage={lead}
          addTitle="Добавить в проект"
          empty="В проекте пока никого нет."
          onAdd={async (userId) => {
            await add.mutateAsync({ projectId: String(id), data: { user_id: userId, role: "Member" } });
            await refresh();
          }}
          onRemove={async (userId) => {
            await remove.mutateAsync({ projectId: String(id), userId: String(userId) });
            await refresh();
          }}
        />
      </Section>
    </>
  );
};

export default ProjectView;
