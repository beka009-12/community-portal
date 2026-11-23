"use client";

import { type FC, Suspense, useState } from "react";
import Link from "next/link";
import { type DashboardArea, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import { MenuIcon } from "@/src/ui/icons";
import { startOver } from "./back-trail";
import PhoneMenu from "./PhoneMenu";
import { useActiveHref } from "./PortalRail";
import scss from "./MobileNav.module.scss";

interface ITabsProps {
  area: DashboardArea;
  isActive?: (href: string) => boolean;
}

const NEVER = () => false;

const Tabs: FC<ITabsProps> = ({ area, isActive = NEVER }) => {
  const { navLabel, phone } = NAV_SECTIONS[area];
  const [menuOpen, setMenuOpen] = useState(false);
  // The menu's own pages light the menu cell.
  const menuActive = phone.menu.some((link) => isActive(link.href));

  return (
    <nav className={scss.bottomNav} aria-label={navLabel}>
      {phone.tabs.map((link) => {
        const active = isActive(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`${scss.tab} ${active ? scss.tabActive : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={startOver}
          >
            <span className={scss.tabIcon} aria-hidden="true">
              {link.icon}
            </span>
            <span className={scss.tabLabel}>{link.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className={`${scss.tab} ${menuActive ? scss.tabActive : ""}`}
        aria-haspopup="dialog"
        aria-expanded={menuOpen}
        aria-current={menuActive ? "page" : undefined}
        onClick={() => setMenuOpen(true)}
      >
        <span className={scss.tabIcon} aria-hidden="true">
          <MenuIcon />
        </span>
        <span className={scss.tabLabel}>Меню</span>
      </button>
      <PhoneMenu area={area} open={menuOpen} onClose={() => setMenuOpen(false)} isActive={isActive} />
    </nav>
  );
};

const ActiveTabs: FC<ITabsProps> = ({ area }) => <Tabs area={area} isActive={useActiveHref(NAV_SECTIONS[area].homeHref)} />;

interface IBottomNavProps {
  area: DashboardArea;
}

// A phone's bottom menu (below $nav): four sections and «Меню» for the rest.
// Reads the URL, so the plain menu stands in while Next prerenders the frame.
const BottomNav: FC<IBottomNavProps> = ({ area }) => (
  <Suspense fallback={<Tabs area={area} />}>
    <ActiveTabs area={area} />
  </Suspense>
);

export default BottomNav;
