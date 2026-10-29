import type { FC } from "react";
import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/src/lib/media";
import { PlusIcon } from "@/src/ui/icons";
import Tag from "./Tag";
import scss from "./Kit.module.scss";

export interface IPerson {
  key: number | string;
  name: string;
  initials: string;
  image?: string | null;
  caption?: string;
  // E.g. «Тимлид».
  tag?: string;
  href?: string;
}

interface IPeopleGridProps {
  people: IPerson[];
  empty: string;
  // The last tile: where to add someone.
  add?: { label: string; href: string };
}

interface IPersonBodyProps {
  person: IPerson;
}

const PersonBody: FC<IPersonBodyProps> = ({ person }) => {
  const src = mediaUrl(person.image);
  return (
    <>
      <span className={scss.personAvatar} aria-hidden="true">
        {src ? <Image src={src} alt="" width={64} height={64} unoptimized /> : person.initials}
      </span>
      <span className={scss.personName}>{person.name}</span>
      {person.caption && <span className={scss.personCaption}>{person.caption}</span>}
      {person.tag && <Tag text={person.tag} tone="soft" />}
    </>
  );
};

// Avatars in a grid: leads on the overview, the roster of a team or project.
const PeopleGrid: FC<IPeopleGridProps> = ({ people, empty, add }) => {
  if (people.length === 0 && !add) return <p className={scss.plainEmpty}>{empty}</p>;
  return (
    <ul className={scss.people}>
      {people.map((person) => (
        <li key={person.key}>
          {person.href ? (
            <Link href={person.href} className={scss.person}>
              <PersonBody person={person} />
            </Link>
          ) : (
            <div className={scss.person}>
              <PersonBody person={person} />
            </div>
          )}
        </li>
      ))}
      {add && (
        <li>
          <Link href={add.href} className={`${scss.person} ${scss.personAdd}`}>
            <span className={scss.personAvatar} aria-hidden="true">
              <PlusIcon />
            </span>
            <span className={scss.personName}>{add.label}</span>
          </Link>
        </li>
      )}
    </ul>
  );
};

export default PeopleGrid;
