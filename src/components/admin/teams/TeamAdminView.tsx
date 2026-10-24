"use client";

import { type FC, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { isNotFound, toError } from "@/src/api/errors";
import { getMeReadQueryKey, useMeRead } from "@/src/api/generated/endpoints/me/me";
import { getProjectsListQueryKey } from "@/src/api/generated/endpoints/projects/projects";
import {
  getTeamsListQueryKey,
  getTeamsReadQueryKey,
  useTeamsDelete,
  useTeamsMembersCreate,
  useTeamsMembersDelete,
  useTeamsMembersPartialUpdate,
  useTeamsRead,
} from "@/src/api/generated/endpoints/teams/teams";
import BackLink from "@/src/components/dashboard/BackLink";
import PageHeader from "@/src/components/dashboard/PageHeader";
import Section from "@/src/components/dashboard/Section";
import LinkList from "@/src/components/membership/LinkList";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import facts from "@/src/components/projects-sections/ProjectView.module.scss";
import items from "@/src/components/resume-sections/ResumeItems.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { formatDay } from "@/src/lib/resume-format";
import ConfirmButton from "@/src/ui/ConfirmButton";
import Dialog from "@/src/ui/Dialog";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import form from "@/src/ui/form/form.module.scss";
import { PencilIcon } from "@/src/ui/icons";
import TeamForm from "./TeamForm";

interface ITeamAdminViewProps {
  id: number;
}

const TeamAdminView: FC<ITeamAdminViewProps> = ({ id }) => {
  const team = useTeamsRead(String(id));
  const me = useMeRead();
  const choices = useChoices();
  const router = useRouter();
  const queryClient = useQueryClient();
  const add = useTeamsMembersCreate();
  const remove = useTeamsMembersDelete();
  const setRole = useTeamsMembersPartialUpdate();
  const deleteTeam = useTeamsDelete();
  const [editing, setEditing] = useState(false);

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

  const data = team.data;
  const { members = [], projects = [] } = data;
  const image = mediaUrl(data.image);
  const teamId = String(id);
  // The list shows the member count; GET me/ the admin's own teams.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(String(id)) }),
      queryClient.invalidateQueries({ queryKey: getTeamsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  const removeTeam = async () => {
    try {
      await deleteTeam.mutateAsync({ id: String(id) });
    } catch (error) {
      throw toError(error);
    }
    // Its projects stay, now without a team.
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getProjectsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);
    router.replace("/admin/teams");
  };

  return (
    <>
      {back}
      <PageHeader title={data.name} />
      <Section title="О команде">
        <div className={form.stack}>
          <dl className={facts.facts}>
            <div>
              <dt>Картинка</dt>
              <dd>
                {image ? (
                  <a href={image} target="_blank" rel="noreferrer" className={items.currentImage} aria-label="Открыть картинку">
                    <Image src={image} alt="" width={64} height={48} unoptimized />
                  </a>
                ) : (
                  "Нет"
                )}
              </dd>
            </div>
            <div>
              <dt>Участников</dt>
              <dd>{members.length}</dd>
            </div>
            <div>
              <dt>Проектов</dt>
              <dd>{projects.length}</dd>
            </div>
            {data.created_at && (
              <div>
                <dt>Создана</dt>
                <dd>{formatDay(data.created_at)}</dd>
              </div>
            )}
          </dl>
          {data.description ? (
            <p className={facts.description}>{data.description}</p>
          ) : (
            <p className={form.hint}>Описания пока нет.</p>
          )}
          <div>
            <button type="button" className={`${form.button} ${form.buttonGhost}`} onClick={() => setEditing(true)}>
              <PencilIcon />
              Изменить
            </button>
            <Dialog open={editing} title="Команда" onClose={() => setEditing(false)}>
              <TeamForm team={{ ...data, id }} onDone={() => setEditing(false)} />
            </Dialog>
          </div>
        </div>
      </Section>
      <Section title="Состав" description="Тимлидов назначаете вы. Тимлид сам добавляет и убирает обычных участников.">
        <MemberRoster
          members={members}
          meId={me.data?.id}
          // The admin layout lets only the admin in.
          accountRole="Admin"
          canManage
          addTitle="Добавить в команду"
          empty="В команде пока никого нет."
          onAdd={async (userId) => {
            await add.mutateAsync({ teamId, data: { user_id: userId, role: "Member" } });
            await refresh();
          }}
          onRemove={async (userId) => {
            await remove.mutateAsync({ teamId, userId: String(userId) });
            await refresh();
          }}
          onRoleChange={async (userId, role) => {
            await setRole.mutateAsync({ teamId, userId: String(userId), data: { role } });
            await refresh();
          }}
        />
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
      <Section title="Удаление" description="Команда пропадёт вместе с составом. Её проекты останутся, просто без команды.">
        <ConfirmButton label="Удалить команду" confirmLabel="Да, удалить" onConfirm={removeTeam} />
      </Section>
    </>
  );
};

export default TeamAdminView;
