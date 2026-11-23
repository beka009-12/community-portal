"use client";

import { type FC, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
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
import { joinTeamProjects } from "@/src/api/team-projects";
import PortalHeader from "@/src/components/portal/PortalHeader";
import { Columns } from "@/src/components/portal/Columns";
import Section from "@/src/components/dashboard/Section";
import MemberRoster from "@/src/components/membership/MemberRoster";
import Missing from "@/src/components/membership/Missing";
import { formatDay } from "@/src/lib/resume-format";
import ConfirmButton from "@/src/ui/ConfirmButton";
import DangerZone from "@/src/ui/DangerZone";
import { FormSkeleton, LoadError } from "@/src/ui/form/LoadState";
import TeamForm from "./TeamForm";

interface ITeamSettingsProps {
  id: number;
}

// Everything the admin changes about a team, on one page: its card (name,
// description, logo), the roster with roles, and deleting it. The team page
// itself only shows.
const TeamSettings: FC<ITeamSettingsProps> = ({ id }) => {
  const team = useTeamsRead(String(id));
  const me = useMeRead();
  const router = useRouter();
  const queryClient = useQueryClient();
  const add = useTeamsMembersCreate();
  const remove = useTeamsMembersDelete();
  const setRole = useTeamsMembersPartialUpdate();
  const deleteTeam = useTeamsDelete();
  // Bumped after a save: the form remounts with the saved values and an
  // empty file field.
  const [saves, setSaves] = useState(0);
  const [saved, setSaved] = useState(false);

  const back = { href: `/admin/teams/${id}`, label: team.data?.name ?? "Команда" };
  const header = <PortalHeader area="admin" title="Настройки команды" back={back} />;
  if (team.isPending) return (<>{header}<FormSkeleton rows={4} /></>);
  if (team.isError) {
    return (
      <>
        {header}
        {isNotFound(team.error) ? (
          <Missing text="Такой команды нет: возможно, её удалили." backHref="/admin/teams" backLabel="К списку" />
        ) : (
          <LoadError onRetry={() => void team.refetch()} />
        )}
      </>
    );
  }

  const data = team.data;
  const teamId = String(id);
  // The list shows the member count; GET me/ the admin's own teams.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: getTeamsReadQueryKey(teamId) }),
      queryClient.invalidateQueries({ queryKey: getTeamsListQueryKey() }),
      queryClient.invalidateQueries({ queryKey: getMeReadQueryKey() }),
    ]);

  const removeTeam = async () => {
    try {
      await deleteTeam.mutateAsync({ id: teamId });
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

  const aside = (
    <Section title="Удаление">
      <DangerZone text="Команда пропадёт вместе с составом. Её проекты останутся, просто без команды.">
        <ConfirmButton
          label="Удалить команду"
          title="Удалить команду?"
          description="Команда пропадёт вместе с составом. Её проекты останутся, просто без команды."
          confirmLabel="Удалить команду"
          onConfirm={removeTeam}
        />
      </DangerZone>
    </Section>
  );

  return (
    <>
      {header}
      <Columns aside={aside}>
        <Section
          title="Данные команды"
          description={data.created_at ? `Создана ${formatDay(data.created_at)}.` : undefined}
        >
          <TeamForm
            key={saves}
            team={{ ...data, id }}
            done={saved ? "Сохранено" : undefined}
            onEdit={() => setSaved(false)}
            onDone={() => {
              setSaves((count) => count + 1);
              setSaved(true);
            }}
          />
        </Section>
        <Section title="Состав и роли" description="Нажмите на участника, чтобы назначить или снять тимлида либо убрать из команды.">
          <MemberRoster
            members={data.members ?? []}
            meId={me.data?.id}
            // The admin layout lets only the admin in.
            accountRole="Admin"
            canManage
            addTitle="Добавить в команду"
            empty="В команде пока никого нет."
            onAdd={async (userId) => {
              await add.mutateAsync({ teamId, data: { user_id: userId, role: "Member" } });
              await joinTeamProjects(queryClient, userId, data.projects ?? []);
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
      </Columns>
    </>
  );
};

export default TeamSettings;
