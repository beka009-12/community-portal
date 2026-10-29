"use client";

import type { FC } from "react";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound } from "@/src/api/errors";
import { useTeamsRead } from "@/src/api/generated/endpoints/teams/teams";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import CoverGrid from "@/src/components/portal/CoverGrid";
import Facts from "@/src/components/portal/Facts";
import { IdentityCard } from "@/src/components/portal/Hero";
import MemberCards from "@/src/components/membership/MemberCards";
import Section from "@/src/components/dashboard/Section";
import Missing from "@/src/components/membership/Missing";
import { displayName } from "@/src/lib/people";
import { formatDay } from "@/src/lib/resume-format";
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
  const choices = useChoices();

  const back = { href: "/admin/teams", label: "Команды" };
  if (team.isPending) return (<><PortalHeader area="admin" title="Команда" back={back} /><FormSkeleton rows={4} /></>);
  if (team.isError) {
    return (
      <>
        <PortalHeader area="admin" title="Команда" back={back} />
        {isNotFound(team.error) ? (
          <Missing text="Такой команды нет: возможно, её удалили." backHref="/admin/teams" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void team.refetch()} />
        )}
      </>
    );
  }

  const { name, description, image, created_at: createdAt, members = [], projects = [] } = team.data;
  const leads = members.filter((member) => member.role === "Team_Lead" && member.user);

  const aside = (
    <Section title="О команде">
      <Facts
        facts={[
          { label: "Участников", value: members.length },
          {
            label: "Тимлиды",
            value:
              leads.length === 0
                ? "Не назначены"
                : leads.map(({ user }, index) => (
                    <span key={user?.id ?? index}>
                      {index > 0 && ", "}
                      <Link href={`/admin/users/${user?.id}`}>{user ? displayName(user) || "Без имени" : ""}</Link>
                    </span>
                  )),
          },
          { label: "Проектов", value: projects.length },
          ...(createdAt ? [{ label: "Создана", value: formatDay(createdAt) }] : []),
        ]}
      />
    </Section>
  );

  return (
    <>
      <PortalHeader
        area="admin"
        title={name}
        back={back}
        action={
          <Link href={`/admin/teams/${id}/settings`} className={form.button}>
            <SettingsIcon />
            Настройки команды
          </Link>
        }
      />
      <Columns aside={aside}>
        <IdentityCard
          shape="cover"
          image={image}
          fallback={name.charAt(0).toUpperCase()}
          body={description}
          empty="Описание пока не заполнено. Его можно добавить в настройках команды."
        />
        <Section title="Состав" description="Состав и роли меняются в настройках команды.">
          <MemberCards
            members={members}
            meId={undefined}
            empty="В команде пока никого нет."
            href={(userId) => `/admin/users/${userId}`}
          />
        </Section>
        <Section title="Проекты" description="Команда назначается проекту в его карточке.">
          <CoverGrid
            empty="У команды пока нет проектов."
            items={projects.map((project) => ({
              key: project.id ?? project.name,
              href: `/admin/projects/${project.id}`,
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

export default TeamAdminView;
