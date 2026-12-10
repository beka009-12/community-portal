"use client";

import { type FC, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getTeamsReadQueryKey,
  useTeamsMembersCreate,
  useTeamsMembersDelete,
  useTeamsMembersPartialUpdate,
  useTeamsRead,
} from "@/src/api/generated/endpoints/teams/teams";
import { joinTeamProjects } from "@/src/api/team-projects";
import Section from "@/src/components/dashboard/Section";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import { Columns } from "@/src/components/portal/Columns";
import CoverGrid from "@/src/components/portal/CoverGrid";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import MemberCards from "@/src/components/membership/MemberCards";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { canManageMembers, roleIn } from "@/src/lib/membership";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";

interface ITeamViewProps {
  id: number;
}

const TeamView: FC<ITeamViewProps> = ({ id }) => {
  const team = useTeamsRead(String(id));
  const me = useMeRead();
  const choices = useChoices();
  const queryClient = useQueryClient();
  const add = useTeamsMembersCreate();
  const remove = useTeamsMembersDelete();
  const setRole = useTeamsMembersPartialUpdate();
  const [roster, setRoster] = useState(false);

  // With one team the list opens it right away: no list to go back to.
  const back = me.data && me.data.teams?.length !== 1 ? { href: "/account/teams", label: "Мои команды" } : undefined;
  if (team.isPending) return (<><PortalHeader area="account" title="Команда" back={back} /><FormSkeleton rows={4} /></>);
  if (team.isError) {
    return (
      <>
        <PortalHeader area="account" title="Команда" back={back} />
        {isNotFound(team.error) ? (
          <Missing text="Такой команды нет: возможно, её удалили." backHref="/account/teams" backLabel="К моим командам" />
        ) : (
          <LoadError onRetry={() => void team.refetch()} />
        )}
      </>
    );
  }

  const { name, description, image, created_at: createdAt, members = [], projects = [] } = team.data;
  const role = roleIn(members, me.data?.id);
  const manage = canManageMembers(role, me.data?.role);
  // Only the admin names leads: the API lets a lead add and remove members only.
  const admin = me.data?.role === "Admin";
  const leads = members.filter((member) => member.role === "Team_Lead" && member.user);
  // Removing myself would change my teams in GET me/ too.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(id)) }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  const aside = (
    <Section title="О команде">
      <Facts
        facts={[
          ...(role ? [{ label: "Ваша роль", value: role === "Team_Lead" ? "Тимлид" : "Участник" }] : []),
          { label: "Участников", value: members.length },
          {
            label: "Тимлиды",
            value: leads.length === 0 ? "Не назначены" : leads.map(({ user }) => (user ? displayName(user) : "")).join(", "),
          },
          { label: "Проектов", value: projects.length },
          ...(createdAt ? [{ label: "Создана", value: formatDay(createdAt) }] : []),
        ]}
      />
    </Section>
  );

  return (
    <>
      <PortalHeader area="account" title={name} back={back} />
      <Columns aside={aside}>
        <IdentityCard
          shape="logo"
          image={image}
          fallback={name.charAt(0).toUpperCase()}
          body={description}
          empty="Описание команды пока не заполнено."
        />
        <Section
          title="Состав"
          action={
            manage && (
              <button type="button" className={`${form.smallButton} ${form.smallText} ${form.smallFlush}`} onClick={() => setRoster(true)}>
                <PencilIcon />
                Изменить
              </button>
            )
          }
        >
          <MemberCards
            members={members}
            meId={me.data?.id}
            empty="В команде пока никого нет."
          />
          {manage && (
            <Dialog open={roster} title="Состав команды" onClose={() => setRoster(false)}>
              <MemberRoster
                members={members}
                meId={me.data?.id}
                accountRole={me.data?.role}
                canManage
                addTitle="Добавить в команду"
                empty="В команде пока никого нет."
                onAdd={async (userId) => {
                  await add.mutateAsync({ teamId: String(id), data: { user_id: userId, role: "Member" } });
                  await joinTeamProjects(queryClient, userId, projects);
                  await refresh();
                }}
                onRemove={async (userId) => {
                  await remove.mutateAsync({ teamId: String(id), userId: String(userId) });
                  await refresh();
                }}
                onRoleChange={
                  admin
                    ? async (userId, nextRole) => {
                        await setRole.mutateAsync({ teamId: String(id), userId: String(userId), data: { role: nextRole } });
                        await refresh();
                      }
                    : undefined
                }
              />
            </Dialog>
          )}
        </Section>
        <Section title="Проекты" phoneBare>
          <CoverGrid
            carousel
            empty="У команды пока нет проектов."
            items={projects.map((project) => ({
              key: project.id ?? project.name,
              href: `/account/projects/${project.id}`,
              title: project.name,
              image: project.image,
              tag: choiceLabel(choices.data?.project_statuses, project.status) || undefined,
            }))}
          />
        </Section>
      </Columns>
    </>
  );
};

export default TeamView;
