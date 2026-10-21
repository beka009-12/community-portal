import type { FC, ReactNode } from "react";
import DashboardNav from "./DashboardNav";
import { NAV_SECTIONS, type DashboardArea } from "./nav-sections";
import scss from "./DashboardShell.module.scss";

interface IDashboardShellProps {
  area: DashboardArea;
  // The signed-in person's block; it reads the session, so it arrives
  // already wrapped in <Suspense>.
  person: ReactNode;
  children: ReactNode;
}

// Sidebar + content: one frame for the member cabinet and the admin.
const DashboardShell: FC<IDashboardShellProps> = ({ area, person, children }) => {
  return (
    <div className={scss.shell}>
      <DashboardNav {...NAV_SECTIONS[area]} person={person} />
      <main className={scss.content}>{children}</main>
    </div>
  );
};

export default DashboardShell;
