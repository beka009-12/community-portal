"use client";

import { type FC, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTeamsRead } from "@/src/api/generated/endpoints/teams/teams";
import { addToProject, missingFromProject } from "@/src/api/team-projects";
import type { IMembership } from "@/src/lib/membership";
import { shortName } from "@/src/lib/people";
import form from "@/src/ui/form/form.module.scss";
import { PlusIcon } from "@/src/ui/icons";
import scss from "./Membership.module.scss";

const NAMED = 3;

interface ITeamCatchUpProps {
  projectId: number;
  teamId: number | undefined;
  teamName: string | undefined;
  members: readonly IMembership[];
  // The admin brings the team's leads in as leads; a project lead adds members.
  keepLeads: boolean;
  onAdded: () => Promise<unknown>;
}

// The team's people the project lacks: from before teams brought their people
// in, or whom a lead couldn't add. One click adds them all.
const TeamCatchUp: FC<ITeamCatchUpProps> = ({ projectId, teamId, teamName, members, keepLeads, onAdded }) => {
  const queryClient = useQueryClient();
  const team = useTeamsRead(String(teamId), { query: { enabled: teamId !== undefined } });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missing = missingFromProject(team.data?.members, members);
  if (teamId === undefined || missing.length === 0) return null;

  const names = missing.slice(0, NAMED).map(({ user }) => (user ? shortName(user) || "без имени" : ""));
  const rest = missing.length - names.length;
  const who = rest > 0 ? `${names.join(", ")} и ещё ${rest}` : names.join(", ");

  const addAll = async () => {
    setPending(true);
    setError(null);
    try {
      const failed = await addToProject(projectId, missing, keepLeads);
      await Promise.all([onAdded(), queryClient.invalidateQueries({ queryKey: team.queryKey })]);
      if (failed > 0) setError(`Не удалось добавить ${failed} из ${missing.length}. Попробуйте ещё раз.`);
    } catch (failure) {
      console.error("Refreshing the roster failed", failure);
      setError("Не удалось обновить состав. Обновите страницу.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className={scss.catchUp} role="status">
      <p className={scss.catchUpText}>
        Из команды «{teamName}» не в составе: {who}
      </p>
      <button
        type="button"
        className={`${form.smallButton} ${form.smallText}`}
        disabled={pending}
        aria-busy={pending}
        onClick={() => void addAll()}
      >
        <PlusIcon />
        {pending ? "Добавляем…" : missing.length === 1 ? "Добавить" : "Добавить всех"}
      </button>
      {error && (
        <p role="alert" className={`${form.error} ${scss.catchUpError}`}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TeamCatchUp;
