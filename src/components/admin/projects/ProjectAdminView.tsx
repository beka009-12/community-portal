"use client";

import { type FC, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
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
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import MemberCards from "@/src/components/membership/MemberCards";
import Tag from "@/src/components/portal/Tag";
import kit from "@/src/components/portal/Kit.module.scss";
import Section from "@/src/components/dashboard/Section";
import MemberRoster from "@/src/components/membership/MemberRoster";
import TeamCatchUp from "@/src/components/membership/TeamCatchUp";
import Missing from "@/src/components/membership/Missing";
import ProjectForm from "@/src/components/projects-sections/ProjectForm";
import ProjectProgress from "@/src/components/projects-sections/ProjectProgress";
import BoardLink from "@/src/components/tasks-sections/BoardLink";
import { linkLabel } from "@/src/lib/links";
import { plural } from "@/src/lib/plural";
import { formatDay } from "@/src/lib/resume-format";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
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
  const choices = useChoices();
  const router = useRouter();
  const queryClient = useQueryClient();
  const add = useProjectsMembersCreate();
  const remove = useProjectsMembersDelete();
  const setRole = useProjectsMembersPartialUpdate();
  const deleteProject = useProjectsDelete();
  const [editing, setEditing] = useState(false);
  const [roster, setRoster] = useState(false);

  const back = { href: "/admin/projects", label: "Проекты" };
  if (project.isPending) return (<><PortalHeader area="admin" title="Проект" back={back} /><FormSkeleton rows={4} /></>);
  if (project.isError) {
    return (
      <>
        <PortalHeader area="admin" title="Проект" back={back} />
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
  const members = data.members ?? [];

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

  const aside = (
    <Section title="О проекте">
      <Facts
        facts={[
          {
            label: "Команда",
            value: teamId !== undefined ? <Link href={`/admin/teams/${teamId}`}>{data.team?.name}</Link> : "Без команды",
          },
          { label: "Категория", value: data.category || "Не указана" },
          ...(data.created_at ? [{ label: "Создан", value: formatDay(data.created_at) }] : []),
          ...(data.demo_url
            ? [{ label: "Демо", value: <a href={data.demo_url} target="_blank" rel="noreferrer">{linkLabel(data.demo_url)}</a> }]
            : []),
          ...(data.github_url
            ? [{ label: "GitHub", value: <a href={data.github_url} target="_blank" rel="noreferrer">{linkLabel(data.github_url)}</a> }]
            : []),
        ]}
      />
      <button type="button" className={`${form.button} ${form.buttonGhost} ${kit.wide}`} onClick={() => setEditing(true)}>
        <PencilIcon />
        Изменить проект
      </button>
      <Dialog open={editing} title="Проект" onClose={() => setEditing(false)}>
        <ProjectForm project={{ ...data, id }} withTeam onDone={() => setEditing(false)} />
        <DangerZone text="Проект пропадёт с витрины и из команды вместе с составом. Восстановить нельзя.">
          <ConfirmButton
            label="Удалить проект"
            title="Удалить проект?"
            description="Проект пропадёт с витрины и из команды вместе с составом. Восстановить нельзя."
            confirmLabel="Удалить проект"
            onConfirm={removeProject}
          />
        </DangerZone>
      </Dialog>
    </Section>
  );

  return (
    <>
      <PortalHeader area="admin" title={data.name} back={back} action={<BoardLink projectId={id} />} />
      <Columns aside={aside}>
        <IdentityCard
          shape="cover"
          image={data.image}
          fallback={data.name.charAt(0).toUpperCase()}
          tags={
            data.status && (
              <Tag
                text={choiceLabel(choices.data?.project_statuses, data.status)}
                tone={data.status === "In_progress" ? "soft" : "quiet"}
              />
            )
          }
          body={data.description}
          empty="Описание пока не заполнено."
        />
        <Section
          title="Состав"
          description={
            members.length > 0 ? `${members.length} ${plural(members.length, "участник", "участника", "участников")}` : undefined
          }
          action={
            <button type="button" className={`${form.smallButton} ${form.smallText} ${form.smallFlush}`} onClick={() => setRoster(true)}>
              <PencilIcon />
              Изменить
            </button>
          }
        >
          <TeamCatchUp
            projectId={id}
            teamId={teamId}
            teamName={data.team?.name}
            members={members}
            keepLeads
            onAdded={refresh}
          />
          <MemberCards
            members={members}
            meId={me.data?.id}
            empty="В проекте пока никого нет."
            href={(userId) => `/admin/users/${userId}`}
          />
          <Dialog open={roster} title="Состав проекта" onClose={() => setRoster(false)}>
            <MemberRoster
              members={members}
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
          </Dialog>
        </Section>
        <Section title="Задачи" description="Сколько задач в каждой колонке доски.">
          <ProjectProgress projectId={id} />
        </Section>
      </Columns>
    </>
  );
};

export default ProjectAdminView;
