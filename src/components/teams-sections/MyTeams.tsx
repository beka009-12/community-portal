"use client";

import type { CSSProperties, FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { getTeamsReadQueryOptions } from "@/src/api/generated/endpoints/teams/teams";
import scss from "@/src/components/membership/Mine.module.scss";
import { TeamsSkeleton } from "@/src/components/membership/MineSkeleton";
import FaceStack from "@/src/components/portal/FaceStack";
import Tag from "@/src/components/portal/Tag";
import { mediaUrl } from "@/src/lib/media";
import { initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { LoadError } from "@/src/ui/form/LoadState";
import { ChevronRightIcon } from "@/src/ui/icons";

type OrderStyle = CSSProperties & Record<"--order", number>;

// The teams come with GET me/ (name, logo, my role); each team's own
// request adds its people and description, and is the one its page reuses.
const MyTeams: FC = () => {
  const me = useMeRead();
  const teams = me.data?.teams ?? [];
  const details = useQueries({ queries: teams.map((team) => getTeamsReadQueryOptions(String(team.id))) });

  if (me.isPending) return <TeamsSkeleton />;
  if (me.isError) return <LoadError onRetry={() => void me.refetch()} />;
  if (teams.length === 0) {
    return (
      <div className={scss.empty}>
        <b>Вы пока не в команде</b>
        <p>Команды собирает администратор. Как только вас добавят, команда появится здесь.</p>
      </div>
    );
  }

  return (
    <ul className={scss.teams}>
      {teams.map((team, index) => {
        const detail = details[index]?.data;
        const members = detail?.members?.flatMap(({ user }) => (user?.id === undefined ? [] : [user]));
        const logo = mediaUrl(team.image);
        const style: OrderStyle = { "--order": index };
        return (
          <li key={team.id} className={scss.item} style={style}>
            <Link href={`/account/teams/${team.id}`} className={scss.team}>
              <span className={scss.logo} aria-hidden="true">
                {logo ? <Image src={logo} alt="" width={160} height={160} unoptimized /> : team.name.charAt(0).toUpperCase()}
              </span>
              <span className={scss.text}>
                <span className={scss.name}>
                  {team.name}
                  {team.role === "Team_Lead" && <Tag text="Вы тимлид" tone="soft" className={scss.lead} />}
                </span>
                {detail?.description && <span className={scss.about}>{detail.description}</span>}
              </span>
              <span className={scss.people}>
                <FaceStack
                  faces={members?.map((user) => ({ key: user.id ?? initials(user), initials: initials(user), image: user.avatar }))}
                />
                {members ? `${members.length} ${plural(members.length, "участник", "участника", "участников")}` : null}
              </span>
              <span className={scss.chevron}>
                <ChevronRightIcon />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default MyTeams;
