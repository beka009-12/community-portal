"use client";

import type { FC } from "react";
import { useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { getProjectsReadQueryOptions } from "@/src/api/generated/endpoints/projects/projects";
import scss from "@/src/components/membership/Mine.module.scss";
import { ProjectsSkeleton } from "@/src/components/membership/MineSkeleton";
import ProjectCards from "@/src/components/membership/ProjectCards";
import { LoadError } from "@/src/ui/form/LoadState";

// The projects come with GET me/ (name, cover, status, my role); each
// project's own request adds its team and people, and is the one its page
// reuses.
const MyProjects: FC = () => {
  const me = useMeRead();
  const choices = useChoices();
  const projects = me.data?.projects ?? [];
  const details = useQueries({ queries: projects.map((project) => getProjectsReadQueryOptions(project.id)) });

  if (me.isPending) return <ProjectsSkeleton />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  if (projects.length === 0) {
    return (
      <div className={scss.empty}>
        <b>Вы пока не в проекте</b>
        <p>В проекты добавляют тимлиды и администратор. Как только вас добавят, проект появится здесь.</p>
      </div>
    );
  }

  return (
    <ProjectCards
      staged
      projects={projects.map((project, index) => {
        const detail = details[index]?.data;
        return {
          key: project.id,
          href: `/account/projects/${project.id}`,
          name: project.name,
          image: project.image,
          status: choiceLabel(choices.data?.project_statuses, project.status),
          lead: project.role === "Team_Lead",
          team: detail ? detail.team?.name || "Без команды" : undefined,
          members: detail?.members?.flatMap(({ user }) => (user?.id === undefined ? [] : [user])),
        };
      })}
    />
  );
};

export default MyProjects;
