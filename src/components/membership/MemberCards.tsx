"use client";

import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { choiceLabel, useChoices } from "@/src/api/choices";
import type { MemberShort } from "@/src/api/generated/models";
import type { IMembership } from "@/src/lib/membership";
import { mediaUrl } from "@/src/lib/media";
import { displayName, initials } from "@/src/lib/people";
import scss from "./Membership.module.scss";

type Member = IMembership & { user: MemberShort & { id: number } };

interface IMemberCardsProps {
  members: readonly IMembership[];
  meId: number | undefined;
  empty: string;
  // Each card opens this, e.g. the admin's page of the user.
  href?: (userId: number) => string;
}

// Leads first, then me, then everyone else as the API lists them.
const rank = (member: Member, meId: number | undefined): number =>
  member.role === "Team_Lead" ? 0 : member.user.id === meId ? 1 : 2;

// The roster of a team or project: a card per person, face and name on the
// left, what they do under the name.
const MemberCards: FC<IMemberCardsProps> = ({ members, meId, empty, href }) => {
  const choices = useChoices();
  const people = members
    .filter((member): member is Member => member.user?.id !== undefined)
    .sort((a, b) => rank(a, meId) - rank(b, meId));

  if (people.length === 0) return <p className={scss.empty}>{empty}</p>;
  return (
    <ul className={scss.cards}>
      {people.map(({ user, role }) => {
        const name = displayName(user);
        const src = mediaUrl(user.avatar);
        const lead = role === "Team_Lead";
        const position = choiceLabel(choices.data?.positions, user.position);
        const body = (
          <>
            <span className={`${scss.avatar} ${scss.cardAvatar}`} aria-hidden="true">
              {src ? <Image src={src} alt="" width={96} height={96} unoptimized /> : initials(user)}
            </span>
            <span className={scss.text}>
              <span className={`${scss.cardName} ${name ? "" : scss.nameless}`}>
                {name || "Без имени"}
                {user.id === meId && <span className={scss.you}> (вы)</span>}
              </span>
              {(lead || position) && (
                <span className={scss.meta}>
                  {lead && <span className={scss.leadText}>Тимлид</span>}
                  {lead && position && ", "}
                  {position}
                </span>
              )}
            </span>
          </>
        );
        return (
          <li key={user.id}>
            {href ? (
              <Link href={href(user.id)} className={`${scss.card} ${scss.cardLink}`}>
                {body}
              </Link>
            ) : (
              <div className={scss.card}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default MemberCards;
