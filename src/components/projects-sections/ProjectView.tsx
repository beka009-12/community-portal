"use client";

import { type FC, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getProjectsReadQueryKey,
  useProjectsMembersCreate,
  useProjectsMembersDelete,
  useProjectsRead,
} from "@/src/api/generated/endpoints/projects/projects";
import Section from "@/src/components/dashboard/Section";
import MemberRoster from "@/src/components/membership/MemberRoster";
import TeamCatchUp from "@/src/components/membership/TeamCatchUp";
import Missing from "@/src/components/membership/Missing";
import { Columns } from "@/src/components/portal/Columns";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import MemberCards from "@/src/components/membership/MemberCards";
import PortalHeader from "@/src/components/portal/PortalHeader";
import Tag from "@/src/components/portal/Tag";
import kit from "@/src/components/portal/Kit.module.scss";
import BoardLink from "@/src/components/tasks-sections/BoardLink";
import { linkLabel } from "@/src/lib/links";
import { canManageMembers, roleIn } from "@/src/lib/membership";
import { plural } from "@/src/lib/plural";
import { formatDay } from "@/src/lib/resume-format";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import ProjectForm from "./ProjectForm";
import ProjectProgress from "./ProjectProgress";

interface IProjectViewProps {
  id: number;
}

const ProjectView: FC<IProjectViewProps> = ({ id }) => {
  const project = useProjectsRead(id);
  const me = useMeRead();
  const choices = useChoices();
  const queryClient = useQueryClient();
  const add = useProjectsMembersCreate();
  const remove = useProjectsMembersDelete();
  const [editing, setEditing] = useState(false);
  const [roster, setRoster] = useState(false);

  // With one project the list opens it right away: no list to go back to.
  const back = me.data && me.data.projects?.length !== 1 ? { href: "/account/projects", label: "Мои проекты" } : undefined;
  if (project.isPending) return (<><PortalHeader area="account" title="Проект" back={back} /><FormSkeleton rows={4} /></>);
  if (project.isError) {
    return (
      <>
        <PortalHeader area="account" title="Проект" back={back} />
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
  const teamId = data.team?.id;
  // The project lead edits the card and the roster (API.md); the admin too.
  const role = roleIn(members, me.data?.id);
  const lead = canManageMembers(role, me.data?.role);
  // Tasks are seen by the project's members and the admin.
  const seesTasks = role !== undefined || me.data?.role === "Admin";
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getProjectsReadQueryKey(id) }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  const aside = (
    <Section title="О проекте" description={lead ? "Вы тимлид: карточку и состав обновляете вы." : undefined}>
      <Facts
        facts={[
          ...(role ? [{ label: "Ваша роль", value: role === "Team_Lead" ? "Тимлид" : "Участник" }] : []),
          {
            label: "Команда",
            value: teamId !== undefined ? <Link href={`/account/teams/${teamId}`}>{data.team?.name}</Link> : "Без команды",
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
      {lead && (
        <>
          <button type="button" className={`${form.button} ${form.buttonGhost} ${kit.wide}`} onClick={() => setEditing(true)}>
            <PencilIcon />
            Изменить проект
          </button>
          <Dialog open={editing} title="Карточка проекта" onClose={() => setEditing(false)}>
            <ProjectForm project={{ ...data, id }} onDone={() => setEditing(false)} />
          </Dialog>
        </>
      )}
    </Section>
  );

  return (
    <>
      <PortalHeader area="account" title={data.name} back={back} action={seesTasks && <BoardLink projectId={id} />} />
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
            lead && (
              <button type="button" className={`${form.smallButton} ${form.smallText} ${form.smallFlush}`} onClick={() => setRoster(true)}>
                <PencilIcon />
                Изменить
              </button>
            )
          }
        >
          {lead && (
            <TeamCatchUp
              projectId={id}
              teamId={teamId}
              teamName={data.team?.name}
              members={members}
              keepLeads={me.data?.role === "Admin"}
              onAdded={refresh}
            />
          )}
          <MemberCards
            members={members}
            meId={me.data?.id}
            empty="В проекте пока никого нет."
          />
          {lead && (
            <Dialog open={roster} title="Состав проекта" onClose={() => setRoster(false)}>
              <MemberRoster
                members={members}
                meId={me.data?.id}
                accountRole={me.data?.role}
                canManage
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
            </Dialog>
          )}
        </Section>
        {seesTasks && (
          <Section title="Задачи" description="Сколько задач в каждой колонке доски.">
            <ProjectProgress projectId={id} />
          </Section>
        )}
      </Columns>
    </>
  );
};

export default ProjectView;
