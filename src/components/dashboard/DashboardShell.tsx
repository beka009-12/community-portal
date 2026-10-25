import type { FC, ReactNode } from "react";
import DashboardNav from "./DashboardNav";
import { NAV_SECTIONS, type DashboardArea } from "./nav-sections";
import scss from "./DashboardShell.module.scss";

interface IDashboardShellProps {
  area: DashboardArea;
  // The area switch and the logout; they read the session, so they arrive
  // already wrapped in <Suspense>.
  account: ReactNode;
  children: ReactNode;
}

// Sidebar + content: one frame for the member cabinet and the admin.
const DashboardShell: FC<IDashboardShellProps> = ({ area, account, children }) => {
  return (
    <div className={scss.shell}>
      <DashboardNav {...NAV_SECTIONS[area]} account={account} />
      <main className={scss.content}>{children}</main>
    </div>
  );
};

export default DashboardShell;
