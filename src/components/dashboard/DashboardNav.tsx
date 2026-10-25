"use client";

import { type FC, type MouseEvent, type ReactNode, Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { springs } from "@/src/lib/motion-tokens";
import { CloseIcon, MenuIcon } from "@/src/ui/icons";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import type { DashboardLink, DashboardSection } from "./nav-sections";
import { NAV_BADGES } from "./NavBadge";
import scss from "./DashboardShell.module.scss";

interface INavListProps {
  links: DashboardLink[];
  isActive?: (href: string) => boolean;
}

const NavList: FC<INavListProps> = ({ links, isActive }) => {
  const reduce = useReducedMotion();
  return (
    <ul className={scss.links}>
      {links.map((link) => {
        const active = isActive?.(link.href) ?? false;
        const Badge = link.badge && NAV_BADGES[link.badge];
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`${scss.link} ${active ? scss.linkActive : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <motion.span
                  layoutId="dashboard-nav-pill"
                  className={scss.pill}
                  transition={reduce ? { duration: 0 } : springs.snappy}
                />
              )}
              <span className={scss.linkIcon}>{link.icon}</span>
              <span className={scss.linkLabel}>{link.label}</span>
              {link.count !== undefined && (
                <span
                  className={`${scss.count} ${link.alert ? scss.countAlert : ""}`}
                  aria-label={link.alert ? `Новых: ${link.count}` : `Всего: ${link.count}`}
                >
                  {link.count}
                </span>
              )}
              {Badge && <Badge />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

interface IActiveNavListProps {
  links: DashboardLink[];
  homeHref: string;
}

// The only part that reads the URL. Under /account/teams/[id] the pathname
// isn't known while Next prerenders the shell, so this suspends and the
// plain list stands in (Cache Components: blocking-prerender-client-hook).
const ActiveNavList: FC<IActiveNavListProps> = ({ links, homeHref }) => {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === homeHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return <NavList links={links} isActive={isActive} />;
};

interface IDashboardNavProps extends DashboardSection {
  account: ReactNode;
}

const DashboardNav: FC<IDashboardNavProps> = ({ label, homeHref, navLabel, links, account }) => {
  const [open, setOpen] = useState(false);

  // Any link in the phone menu, including those inside `account`, closes it.
  const closeOnLink = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
  };

  return (
    <aside className={scss.sidebar}>
      <div className={scss.top}>
        <Link href={homeHref} className={scss.brand} aria-label={`Motion Community — ${label}`}>
          <Image src="/brand/motion-logo.svg" alt="" width={253} height={134} unoptimized className={scss.mark} />
          <span className={scss.brandName}>Motion</span>
          <span className={scss.brandChip}>{label}</span>
        </Link>
        <button
          type="button"
          className={scss.toggle}
          aria-expanded={open}
          aria-controls="dashboard-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          {open ? "Закрыть" : "Меню"}
        </button>
      </div>

      <div id="dashboard-menu" className={`${scss.menu} ${open ? scss.menuOpen : ""}`} onClick={closeOnLink}>
        <nav aria-label={navLabel}>
          <Suspense fallback={<NavList links={links} />}>
            <ActiveNavList links={links} homeHref={homeHref} />
          </Suspense>
        </nav>

        <div className={scss.bottom}>
          <ThemeSwitcher compact />
          {account}
        </div>
      </div>
    </aside>
  );
};

export default DashboardNav;
