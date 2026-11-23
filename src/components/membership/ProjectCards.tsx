import type { CSSProperties, FC } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MemberShort } from "@/src/api/generated/models";
import FaceStack from "@/src/components/portal/FaceStack";
import Tag from "@/src/components/portal/Tag";
import kit from "@/src/components/portal/Kit.module.scss";
import { mediaUrl } from "@/src/lib/media";
import { initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { TeamsIcon } from "@/src/ui/icons";
import scss from "./Mine.module.scss";

type OrderStyle = CSSProperties & Record<"--order", number>;

export interface IProjectCard {
  key: number | string;
  href: string;
  name: string;
  image?: string | null;
  // The status's label, on the cover.
  status: string;
  // The member's own role in it.
  lead?: boolean;
  // undefined while the project's own request loads.
  team: string | undefined;
  members: MemberShort[] | undefined;
}

interface IProjectCardsProps {
  projects: IProjectCard[];
  // My projects show once, one card after another. The admin's list changes
  // with every filter, so it shows at once.
  staged?: boolean;
}

// Projects as cover cards: the status on the picture, the team and the
// people under the name. Shared by my projects and the admin's list.
const ProjectCards: FC<IProjectCardsProps> = ({ projects, staged = false }) => (
  <ul className={scss.projects}>
    {projects.map((project, index) => {
      const cover = mediaUrl(project.image);
      const style: OrderStyle | undefined = staged ? { "--order": index } : undefined;
      return (
        <li key={project.key} className={staged ? scss.item : undefined} style={style}>
          <Link href={project.href} className={scss.project}>
            <span className={scss.cover} aria-hidden="true">
              {cover ? (
                // The first cover is the page's largest picture: no lazy loading.
                <Image
                  src={cover}
                  alt=""
                  width={640}
                  height={400}
                  sizes="(max-width: 600px) 100vw, 480px"
                  loading={index === 0 ? "eager" : undefined}
                />
              ) : (
                project.name.charAt(0).toUpperCase()
              )}
              {project.status && <Tag text={project.status} className={scss.coverTag} />}
            </span>
            <span className={scss.projectBody}>
              <span className={scss.name}>
                {project.name}
                {project.lead && <Tag text="Вы тимлид" tone="soft" className={scss.lead} />}
              </span>
              {project.status && <span className={kit.srOnly}>{project.status}</span>}
              <span className={scss.projectFoot}>
                <span className={scss.projectTeam}>
                  {project.team !== undefined && <TeamsIcon />}
                  <span>{project.team ?? ""}</span>
                </span>
                <FaceStack
                  faces={project.members?.map((user) => ({ key: user.id ?? initials(user), initials: initials(user), image: user.avatar }))}
                />
                {project.members && (
                  <span className={kit.srOnly}>
                    {project.members.length} {plural(project.members.length, "участник", "участника", "участников")}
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

export default ProjectCards;
