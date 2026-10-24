"use client";

import type { FC } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import {
  getTeamsReadQueryKey,
  useTeamsMembersCreate,
  useTeamsMembersDelete,
  useTeamsRead,
} from "@/src/api/generated/endpoints/teams/teams";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import LinkList from "@/src/components/membership/LinkList";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import { canManageMembers, roleIn } from "@/src/lib/membership";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";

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

  const back = <BackLink href="/account/teams">Мои команды</BackLink>;
  if (team.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (team.isError) {
    return (
      <>
        {back}
        {isNotFound(team.error) ? (
          <Missing text="Такой команды нет: возможно, её удалили." backHref="/account/teams" backLabel="К моим командам" />
        ) : (
          <LoadError onRetry={() => void team.refetch()} />
        )}
      </>
    );
  }

  const { name, description, members = [], projects = [] } = team.data;
  const manage = canManageMembers(roleIn(members, me.data?.id), me.data?.role);
  // Removing myself would change my teams in GET me/ too.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(id)) }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  return (
    <>
      {back}
      <PageHeader title={name} description={description || undefined} />
      <Section
        title="Состав"
        description={manage ? "Вы можете добавлять и убирать участников. Тимлидов назначает администратор." : undefined}
      >
        <MemberRoster
          members={members}
          meId={me.data?.id}
          accountRole={me.data?.role}
          canManage={manage}
          addTitle="Добавить в команду"
          empty="В команде пока никого нет."
          onAdd={async (userId) => {
            await add.mutateAsync({ teamId: String(id), data: { user_id: userId, role: "Member" } });
            await refresh();
          }}
          onRemove={async (userId) => {
            await remove.mutateAsync({ teamId: String(id), userId: String(userId) });
            await refresh();
          }}
        />
      </Section>
      <Section title="Проекты">
        <LinkList
          items={projects.map((project) => ({
            key: project.id ?? project.name,
            href: `/account/projects/${project.id}`,
            title: project.name,
            image: project.image,
            meta: [choiceLabel(choices.data?.project_statuses, project.status)],
          }))}
          empty="У команды пока нет проектов."
        />
      </Section>
    </>
  );
};

export default TeamView;
