"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useTeamsRead } from "@/src/api/generated/endpoints/teams/teams";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import LinkList from "@/src/components/membership/LinkList";
import { MemberRows } from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { SettingsIcon } from "@/src/ui/icons";

interface ITeamAdminViewProps {
  id: number;
}

// The team as it is: who's in it and what it works on. Changing any of it
// (the card, the logo, the roster and roles, deleting) is in its settings.
const TeamAdminView: FC<ITeamAdminViewProps> = ({ id }) => {
  const team = useTeamsRead(String(id));
  const me = useMeRead();
  const choices = useChoices();

  const back = <BackLink href="/admin/teams">Команды</BackLink>;
  if (team.isPending) return (<>{back}<FormSkeleton rows={4} /></>);
  if (team.isError) {
    return (
      <>
        {back}
        {isNotFound(team.error) ? (
          <Missing text="Такой команды нет: возможно, её удалили." backHref="/admin/teams" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void team.refetch()} />
        )}
      </>
    );
  }

  const { name, description, members = [], projects = [] } = team.data;

  return (
    <>
      {back}
      <PageHeader
        title={name}
        description={description || undefined}
        action={
          <Link href={`/admin/teams/${id}/settings`} className={form.button}>
            <SettingsIcon />
            Настройки команды
          </Link>
        }
      />
      <Section title="Состав" description="Состав и роли меняются в настройках команды.">
        <MemberRows members={members} meId={me.data?.id} empty="В команде пока никого нет." />
      </Section>
      <Section title="Проекты" description="Команда назначается проекту в его карточке.">
        <LinkList
          items={projects.map((project) => ({
            key: project.id ?? project.name,
            href: `/admin/projects/${project.id}`,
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

export default TeamAdminView;
