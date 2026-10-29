"use client";

import type { CSSProperties, FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { choiceLabel, useChoices } from "@/src/api/choices";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { getProjectsReadQueryOptions } from "@/src/api/generated/endpoints/projects/projects";
import scss from "@/src/components/membership/Mine.module.scss";
import { ProjectsSkeleton } from "@/src/components/membership/MineSkeleton";
import FaceStack from "@/src/components/portal/FaceStack";
import Tag from "@/src/components/portal/Tag";
import kit from "@/src/components/portal/Kit.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { LoadError } from "@/src/ui/form/LoadState";
import { TeamsIcon } from "@/src/ui/icons";

type OrderStyle = CSSProperties & Record<"--order", number>;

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
    <ul className={scss.projects}>
      {projects.map((project, index) => {
        const detail = details[index]?.data;
        const members = detail?.members?.flatMap(({ user }) => (user?.id === undefined ? [] : [user]));
        const cover = mediaUrl(project.image);
        const status = choiceLabel(choices.data?.project_statuses, project.status);
        const style: OrderStyle = { "--order": index };
        return (
          <li key={project.id} className={scss.item} style={style}>
            <Link href={`/account/projects/${project.id}`} className={scss.project}>
              <span className={scss.cover} aria-hidden="true">
                {cover ? (
                  // The first cover is the page's largest picture: no lazy loading.
                  <Image src={cover} alt="" width={640} height={400} loading={index === 0 ? "eager" : undefined} unoptimized />
                ) : (
                  project.name.charAt(0).toUpperCase()
                )}
                {status && <Tag text={status} className={scss.coverTag} />}
              </span>
              <span className={scss.projectBody}>
                <span className={scss.name}>
                  {project.name}
                  {project.role === "Team_Lead" && <Tag text="Вы тимлид" tone="soft" className={scss.lead} />}
                </span>
                {status && <span className={kit.srOnly}>{status}</span>}
                <span className={scss.projectFoot}>
                  <span className={scss.projectTeam}>
                    {detail && <TeamsIcon />}
                    <span>{detail ? detail.team?.name || "Без команды" : ""}</span>
                  </span>
                  <FaceStack
                    faces={members?.map((user) => ({ key: user.id ?? initials(user), initials: initials(user), image: user.avatar }))}
                  />
                  {members && (
                    <span className={kit.srOnly}>
                      {members.length} {plural(members.length, "участник", "участника", "участников")}
                    </span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default MyProjects;
