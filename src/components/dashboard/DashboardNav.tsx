"use client";

import { type FC, type ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { springs } from "@/src/lib/motion-tokens";
import { CloseIcon, MenuIcon } from "@/src/ui/icons";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import type { DashboardSection } from "./nav-sections";
import scss from "./DashboardShell.module.scss";

interface IDashboardNavProps extends DashboardSection {
  person: ReactNode;
}

const DashboardNav: FC<IDashboardNavProps> = ({ label, homeHref, navLabel, links, person }) => {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // The phone menu remembers the page it was opened on, so any navigation,
  // including links inside `person`, closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  const isActive = (href: string) =>
    href === homeHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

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
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
          {open ? "Закрыть" : "Меню"}
        </button>
      </div>

      <div id="dashboard-menu" className={`${scss.menu} ${open ? scss.menuOpen : ""}`}>
        <nav aria-label={navLabel}>
          <ul className={scss.links}>
            {links.map((link) => {
              const active = isActive(link.href);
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
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={scss.bottom}>
          <ThemeSwitcher compact />
          {person}
        </div>
      </div>
    </aside>
  );
};

export default DashboardNav;
