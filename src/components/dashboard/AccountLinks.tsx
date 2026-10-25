import type { FC } from "react";
import Link from "next/link";
import { logout } from "@/src/actions/auth";
import { getMe } from "@/src/server/api/me";
import { requireRole } from "@/src/server/auth/dal";
import { AdminIcon, LogoutIcon, ProfileIcon } from "@/src/ui/icons";
import type { DashboardArea } from "./nav-sections";
import scss from "./DashboardShell.module.scss";

interface IAccountLinksProps {
  area: DashboardArea;
}

// Bottom of the sidebar: the way between the two areas, then the logout.
// Reads the session, so it renders inside <Suspense>.
const AccountLinks = async ({ area }: IAccountLinksProps) => {
  const session = await requireRole();
  // Nothing from it is shown: the call is the frame's check that the token
  // still works, and a revoked one goes to /login (see getMe).
  await getMe();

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
      <form action={logout}>
        <button type="submit" className={scss.logout}>
          <LogoutIcon />
          Выйти
        </button>
      </form>
    </>
  );
};

// Same height as the logout row, so nothing jumps when it arrives.
export const AccountLinksSkeleton: FC = () => <span className={scss.skeleton} aria-hidden="true" />;

export default AccountLinks;
