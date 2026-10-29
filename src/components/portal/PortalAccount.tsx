import type { FC } from "react";
import Link from "next/link";
import { logout } from "@/src/actions/auth";
import SettingRow from "@/src/components/dashboard/SettingRow";
import type { DashboardArea } from "@/src/components/dashboard/nav-sections";
import { getMe } from "@/src/server/api/me";
import { requireRole } from "@/src/server/auth/dal";
import form from "@/src/ui/form/form.module.scss";
import { AdminIcon, LogoutIcon, ProfileIcon } from "@/src/ui/icons";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import AreaToast from "./AreaToast";
import scss from "./PortalShell.module.scss";

interface IPortalAccountProps {
  area: DashboardArea;
}

// Bottom of the rail: the way to the other area (the admin's cabinet, or the
// admin from the cabinet), then the logout. Reads the session, so it
// renders inside <Suspense>. A phone's bar has no room for them: the
// cabinet's go to the profile page (PhoneAccountRows), the admin keeps its
// way back to the cabinet.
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
          className={`${scss.item} ${area === "account" ? scss.phoneHidden : ""}`}
          aria-label={switchTo.label}
          data-tip={switchTo.label}
        >
          {switchTo.icon}
        </Link>
      )}
      <form action={logout} className={scss.phoneHidden}>
        <button type="submit" className={scss.item} aria-label="Выйти" data-tip="Выйти">
          <LogoutIcon />
        </button>
      </form>
      {/* Only an admin has two areas to move between. */}
      {session.role === "Admin" && <AreaToast area={area} />}
    </>
  );
};

export const PortalAccountSkeleton: FC<IPortalAccountProps> = ({ area }) => (
  <>
    <span className={`${scss.skeleton} ${area === "account" ? scss.phoneHidden : ""}`} aria-hidden="true" />
    <span className={`${scss.skeleton} ${scss.phoneHidden}`} aria-hidden="true" />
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

// What the rail holds on a wider screen, as rows of the profile page's
// «Аккаунт» card on a phone: the admin for an admin, the logout.
export const PhoneAccountRows = async () => {
  const session = await requireRole();

  return (
    <div className={scss.phoneRows}>
      {session.role === "Admin" && (
        <SettingRow title="Админка" description="Заявки, пользователи, команды и проекты.">
          <Link href="/admin" className={`${form.button} ${form.buttonGhost}`}>
            <AdminIcon />
            Открыть админку
          </Link>
        </SettingRow>
      )}
      <SettingRow title="Выход" description="На этом устройстве понадобится войти заново.">
        <form action={logout}>
          <button type="submit" className={`${form.button} ${form.buttonGhost}`}>
            <LogoutIcon />
            Выйти
          </button>
        </form>
      </SettingRow>
    </div>
  );
};

export default PortalAccount;
