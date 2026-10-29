import type { FC, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MemberShort, TeamDetail, TeamList } from "@/src/api/generated/models";
import FaceStack from "@/src/components/portal/FaceStack";
import Tag from "@/src/components/portal/Tag";
import { mediaUrl } from "@/src/lib/media";
import { displayName, initials } from "@/src/lib/people";
import { plural } from "@/src/lib/plural";
import { ChevronRightIcon } from "@/src/ui/icons";
import scss from "./TeamTable.module.scss";

export interface ITeamTableRow {
  team: TeamList;
  // The team's own request: description, people and projects. undefined
  // while it loads or when it failed.
  detail: TeamDetail | undefined;
  loading: boolean;
}

interface ITeamTableProps {
  rows: ITeamTableRow[];
  // Under the rows, inside the card: the pager.
  footer?: ReactNode;
}

type Person = MemberShort & { id: number };

const COLUMNS = ["Команда", "Тимлид", "Участники", "Проекты"];

const Bone: FC<{ width: string }> = ({ width }) => <span className={scss.bone} style={{ width }} />;

const Face: FC<{ user: Person }> = ({ user }) => {
  const src = mediaUrl(user.avatar);
  return (
    <span className={scss.face} aria-hidden="true">
      {src ? <Image src={src} alt="" width={64} height={64} unoptimized /> : initials(user)}
    </span>
  );
};

const Leads: FC<{ leads: Person[] }> = ({ leads }) => {
  if (leads.length === 0) return <Tag text="Не назначен" tone="soft" />;
  const [first] = leads;
  return (
    <span className={scss.person}>
      <Face user={first} />
      <span className={scss.personText}>
        <span className={scss.personName}>{displayName(first) || "Без имени"}</span>
        {leads.length > 1 && <small>и ещё {leads.length - 1}</small>}
      </span>
    </span>
  );
};

const TeamRow: FC<ITeamTableRow> = ({ team, detail, loading }) => {
  const logo = mediaUrl(team.image);
  const members = detail?.members ?? [];
  const people = members.flatMap(({ user }) => (user?.id === undefined ? [] : [{ ...user, id: user.id }]));
  const leads = members.flatMap(({ user, role }) =>
    role === "Team_Lead" && user?.id !== undefined ? [{ ...user, id: user.id }] : [],
  );
  const count = detail ? people.length : team.members_count ?? 0;
  const projects = detail?.projects ?? [];
  const active = projects.filter((project) => project.status === "In_progress").length;

  return (
    <Link href={`/admin/teams/${team.id}`} className={scss.row}>
      <span className={scss.team}>
        <span className={scss.logo} aria-hidden="true">
          {logo ? <Image src={logo} alt="" width={104} height={104} unoptimized /> : team.name.charAt(0).toUpperCase()}
        </span>
        <span className={scss.teamText}>
          <b className={scss.name}>{team.name}</b>
          {detail?.description && <small className={scss.about}>{detail.description}</small>}
        </span>
      </span>

      <span className={`${scss.cell} ${scss.lead}`}>
        <span className={scss.label}>Тимлид</span>
        {loading ? <Bone width="70%" /> : detail && <Leads leads={leads} />}
      </span>

      <span className={`${scss.cell} ${scss.people}`}>
        <span className={scss.label}>Участники</span>
        {count === 0 ? (
          <span className={scss.none}>Нет</span>
        ) : (
          <span className={scss.value}>
            <b className={scss.number}>{count}</b>
            <span className={scss.srOnly}> {plural(count, "участник", "участника", "участников")}</span>
            <span className={scss.faces}>
              <FaceStack
                shown={3}
                faces={loading ? undefined : people.map((user) => ({ key: user.id, initials: initials(user), image: user.avatar }))}
              />
            </span>
          </span>
        )}
      </span>

      <span className={`${scss.cell} ${scss.projects}`}>
        <span className={scss.label}>Проекты</span>
        {loading ? (
          <Bone width="50%" />
        ) : (
          detail &&
          (projects.length === 0 ? (
            <span className={scss.none}>Нет</span>
          ) : (
            <span className={scss.value}>
              <b className={scss.number}>{projects.length}</b>
              {active > 0 && <Tag text={`${active} в работе`} tone="quiet" />}
            </span>
          ))
        )}
      </span>

      <span className={scss.chevron}>
        <ChevronRightIcon />
      </span>
    </Link>
  );
};

const Head: FC = () => (
  <div className={scss.head} aria-hidden="true">
    {COLUMNS.map((column) => (
      <span key={column}>{column}</span>
    ))}
  </div>
);

// The admin's teams: one card, a row per team with its columns lined up, so
// teams compare at a glance and a missing lead stands out. Narrower, a row
// stacks and names its own columns.
const TeamTable: FC<ITeamTableProps> = ({ rows, footer }) => (
  <div className={scss.table}>
    <Head />
    <ul className={scss.rows}>
      {rows.map((row) => (
        <li key={row.team.id ?? row.team.name}>
          <TeamRow {...row} />
        </li>
      ))}
    </ul>
    {footer && <div className={scss.footer}>{footer}</div>}
  </div>
);

const GHOSTS = ["34%", "48%", "26%", "40%"];

// The same card while the list loads, grey where the content goes.
export const TeamTableSkeleton: FC = () => (
  <div className={scss.table} aria-busy="true" aria-label="Загрузка">
    <Head />
    <ul className={scss.rows} aria-hidden="true">
      {GHOSTS.map((width) => (
        <li key={width}>
          <div className={`${scss.row} ${scss.ghost}`}>
            <span className={scss.team}>
              <span className={`${scss.logo} ${scss.bone}`} />
              <span className={scss.teamText}>
                <Bone width={width} />
              </span>
            </span>
            <span className={`${scss.cell} ${scss.lead}`}>
              <span className={scss.person}>
                <span className={`${scss.face} ${scss.bone}`} />
                <Bone width="60%" />
              </span>
            </span>
            <span className={`${scss.cell} ${scss.people}`}>
              <span className={scss.faces}>
                <FaceStack faces={undefined} shown={3} />
              </span>
            </span>
            <span className={`${scss.cell} ${scss.projects}`}>
              <Bone width="30%" />
            </span>
            <span />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

export default TeamTable;
