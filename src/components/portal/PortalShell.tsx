import { type FC, type ReactNode, Suspense } from "react";
import type { DashboardArea } from "@/src/components/dashboard/nav-sections";
import BackTrailRecorder from "./BackTrailRecorder";
import BottomNav from "./BottomNav";
import MobileTopBar from "./MobileTopBar";
import PortalRail from "./PortalRail";
import scss from "./PortalShell.module.scss";

interface IPortalShellProps {
  area: DashboardArea;
  // The way to the other area and the logout, already wrapped in <Suspense>.
  account: ReactNode;
  children: ReactNode;
}

// One frame for the cabinet and the admin: an icon rail and the page beside
// it, or on a phone a bar on top and a menu at the bottom (CSS picks one).
const PortalShell: FC<IPortalShellProps> = ({ area, account, children }) => (
  <div className={scss.shell}>
    <MobileTopBar area={area} />
    <PortalRail area={area} account={account} />
    <main className={scss.content}>{children}</main>
    <BottomNav area={area} />
    <Suspense fallback={null}>
      <BackTrailRecorder />
    </Suspense>
  </div>
);

export default PortalShell;
