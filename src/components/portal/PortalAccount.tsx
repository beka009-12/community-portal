import type { FC } from "react";
import Link from "next/link";
import { logout } from "@/src/actions/auth";
import SettingRow from "@/src/components/dashboard/SettingRow";
import type { DashboardArea } from "@/src/components/dashboard/nav-sections";
import { getMe } from "@/src/server/api/me";
import { requireRole } from "@/src/server/auth/dal";
import { AdminIcon, LogoutIcon, ProfileIcon } from "@/src/ui/icons";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import AreaSwitcher from "./AreaSwitcher";
import AreaToast from "./AreaToast";
import scss from "./PortalShell.module.scss";

interface IPortalAccountProps {
  area: DashboardArea;
}

// Bottom of the rail: the way to the other area (the admin's cabinet, or the
// admin from the cabinet), then the logout. Reads the session, so it
// renders inside <Suspense>. The rail is gone on a phone: there the logout
// is on the profile and settings pages.
const PortalAccount = async ({ area }: IPortalAccountProps) => {
  const session = await requireRole();
  // The frame's check that the token still works: a revoked one goes to /login.
  await getMe();

  const switchTo =
    area === "admin"
      ? { href: "/account", label: "Мой кабинет", icon: <ProfileIcon /> }
      : session.role === "Admin"
        ? { href: "/admin", label: "Админка", icon: <AdminIcon /> }
        : null;

  return (
    <>
      {switchTo && (
        <Link
          href={switchTo.href}
          className={scss.item}
          aria-label={switchTo.label}
          data-tip={switchTo.label}
        >
          {switchTo.icon}
        </Link>
      )}
      <form action={logout}>
        <button type="submit" className={scss.item} aria-label="Выйти" data-tip="Выйти">
          <LogoutIcon />
        </button>
      </form>
      {/* Only an admin has two areas to move between. */}
      {session.role === "Admin" && (
        <>
          <AreaToast area={area} />
          <AreaSwitcher area={area} />
        </>
      )}
    </>
  );
};

export const PortalAccountSkeleton: FC = () => (
  <>
    <span className={scss.skeleton} aria-hidden="true" />
    <span className={scss.skeleton} aria-hidden="true" />
  </>
);

// The rail's theme button, as a row of the settings page on a phone.
export const PhoneThemeRow: FC = () => (
  <div className={scss.phoneRows}>
    <SettingRow title="Тема">
      <ThemeSwitcher />
    </SettingRow>
  </div>
);

export default PortalAccount;
