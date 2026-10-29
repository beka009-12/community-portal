import type { FC, ReactNode } from "react";
import Link from "next/link";
import { type DashboardArea, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import { ArrowLeftIcon } from "@/src/ui/icons";
import scss from "./Kit.module.scss";

interface IPortalHeaderProps {
  title: string;
  // Named in the «Motion · админка» line over the title.
  area: DashboardArea;
  // A detail page: back to its list instead of that line.
  back?: { href: string; label: string };
  description?: string;
  // The screen's one main action.
  action?: ReactNode;
}

const PortalHeader: FC<IPortalHeaderProps> = ({ title, area, back, description, action }) => (
  <header className={scss.header}>
    <div className={scss.headerText}>
      {back ? (
        <Link href={back.href} className={scss.crumb}>
          <ArrowLeftIcon />
          {back.label}
        </Link>
      ) : (
        <span className={scss.crumb}>
          Motion <span className={scss.crumbChip}>{NAV_SECTIONS[area].label}</span>
        </span>
      )}
      <h1 className={scss.title}>{title}</h1>
      {description && <p className={scss.description}>{description}</p>}
    </div>
    {action && <div className={scss.actions}>{action}</div>}
  </header>
);

export default PortalHeader;
