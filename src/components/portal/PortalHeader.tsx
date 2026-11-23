import { type FC, type ReactNode, Suspense } from "react";
import { type DashboardArea, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import BackCrumb, { CrumbLink, type IBackTarget } from "./BackCrumb";
import scss from "./Kit.module.scss";

interface IPortalHeaderProps {
  title: string;
  // Named in the «Motion · админка» line over the title.
  area: DashboardArea;
  // A detail page: its list, where back leads when there's no way to retrace.
  back?: IBackTarget;
  // How the back link of a page opened from here names it, if not the title.
  crumb?: string;
  description?: string;
  // Beside the title, on its line at every width (the dashboard's calendar).
  aside?: ReactNode;
  // The screen's one main action.
  action?: ReactNode;
}

const PortalHeader: FC<IPortalHeaderProps> = ({ title, area, back, crumb, description, aside, action }) => {
  const chip = (
    <span className={`${scss.crumb} ${scss.crumbArea}`}>
      Motion <span className={scss.crumbChip}>{NAV_SECTIONS[area].label}</span>
    </span>
  );
  return (
    <header className={scss.header}>
      <div className={scss.headerText}>
        {/* Reads the URL, so it suspends while Next prerenders the page. */}
        <Suspense fallback={back ? <CrumbLink {...back} /> : chip}>
          <BackCrumb name={crumb ?? title} fallback={back}>
            {chip}
          </BackCrumb>
        </Suspense>
        {aside ? (
          <div className={scss.titleRow}>
            <h1 className={scss.title}>{title}</h1>
            {aside}
          </div>
        ) : (
          <h1 className={scss.title}>{title}</h1>
        )}
        {description && <p className={scss.description}>{description}</p>}
      </div>
      {action && <div className={scss.actions}>{action}</div>}
    </header>
  );
};

export default PortalHeader;
