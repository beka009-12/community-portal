"use client";

import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import type { ProjectDetail } from "@/src/api/generated/models";
import { mediaUrl } from "@/src/lib/media";
import scss from "./ProjectView.module.scss";

interface IProjectFactsProps {
  project: ProjectDetail;
  // The team page in the area the card is shown in.
  teamHref: (teamId: number) => string;
}

// Cover, facts and description: the same card in the cabinet and the admin.
const ProjectFacts: FC<IProjectFactsProps> = ({ project, teamHref }) => {
  const choices = useChoices();
  const cover = mediaUrl(project.image);
  const { team } = project;

  return (
    <>
      {cover && (
        <a href={cover} target="_blank" rel="noreferrer" className={scss.cover} aria-label="Открыть обложку">
          <Image src={cover} alt="" width={680} height={383} unoptimized />
        </a>
      )}
      <dl className={scss.facts}>
        <div>
          <dt>Статус</dt>
          <dd>{choiceLabel(choices.data?.project_statuses, project.status) || "—"}</dd>
        </div>
        <div>
          <dt>Категория</dt>
          <dd>{project.category || "—"}</dd>
        </div>
        <div>
          <dt>Команда</dt>
          <dd>{team?.id !== undefined ? <Link href={teamHref(team.id)}>{team.name}</Link> : "Без команды"}</dd>
        </div>
        {project.demo_url && (
          <div>
            <dt>Демо</dt>
            <dd>
              <a href={project.demo_url} target="_blank" rel="noreferrer">
                {project.demo_url}
              </a>
            </dd>
          </div>
        )}
        {project.github_url && (
          <div>
            <dt>GitHub</dt>
            <dd>
              <a href={project.github_url} target="_blank" rel="noreferrer">
                {project.github_url}
              </a>
            </dd>
          </div>
        )}
      </dl>
      {project.description && <p className={scss.description}>{project.description}</p>}
    </>
  );
};

export default ProjectFacts;
