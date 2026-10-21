import type { FC } from "react";
import Link from "next/link";
import { logout } from "@/src/actions/auth";
import { MOCK_ME } from "@/src/data/me";
import { USER_ROLE_LABELS } from "@/src/lib/api-enums";
import { requireRole } from "@/src/server/auth/dal";
import { AdminIcon, LogoutIcon, ProfileIcon } from "@/src/ui/icons";
import type { DashboardArea } from "./nav-sections";
import scss from "./DashboardShell.module.scss";

interface ICurrentPersonProps {
  area: DashboardArea;
}

const initials = (firstName: string, lastName: string, fallback: string): string =>
  (`${firstName.charAt(0)}${lastName.charAt(0)}` || fallback.charAt(0)).toUpperCase();

// Bottom of the sidebar: the way between the two areas, then who is signed
// in and the logout. Reads the session, so it renders inside <Suspense>.
const CurrentPerson = async ({ area }: ICurrentPersonProps) => {
  const session = await requireRole();
  const me = MOCK_ME;
  const name = `${me.first_name} ${me.last_name}`.trim() || me.username;

  const switchTo =
    area === "admin"
      ? { href: "/account", label: "Мой профиль", icon: <ProfileIcon /> }
      : session.role === "Admin"
        ? { href: "/admin", label: "Админка", icon: <AdminIcon /> }
        : null;

  return (
    <>
      {switchTo && (
        <Link href={switchTo.href} className={scss.switchLink}>
          {switchTo.icon}
          {switchTo.label}
        </Link>
      )}
      <div className={scss.account}>
        <span className={scss.avatar} aria-hidden="true">
          {initials(me.first_name, me.last_name, me.username)}
        </span>
        <span className={scss.accountName}>
          {name}
          <small>{USER_ROLE_LABELS[session.role]}</small>
        </span>
        <form action={logout}>
          <button type="submit" className={scss.logout} aria-label="Выйти" title="Выйти">
            <LogoutIcon />
          </button>
        </form>
      </div>
    </>
  );
};

// Same size as the real block, so nothing jumps when it arrives.
export const PersonSkeleton: FC = () => (
  <div className={scss.account} aria-hidden="true">
    <span className={`${scss.avatar} ${scss.skeleton}`} />
    <span className={scss.accountName}>
      <span className={scss.skeletonLine} />
      <span className={`${scss.skeletonLine} ${scss.skeletonShort}`} />
    </span>
  </div>
);

export default CurrentPerson;
