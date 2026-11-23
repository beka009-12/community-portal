"use client";

import type { FC } from "react";
import Link from "next/link";
import { type DashboardArea, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import Dialog from "@/src/ui/Dialog";
import { ChevronRightIcon } from "@/src/ui/icons";
import ThemeSwitcher from "@/src/ui/ThemeSwitcher";
import { startOver } from "./back-trail";
import scss from "./MobileNav.module.scss";

interface IPhoneMenuProps {
  area: DashboardArea;
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
}

// The bottom menu's fifth cell: the sections that didn't fit, and the theme.
// No logout here: it's on the profile and settings pages.
const PhoneMenu: FC<IPhoneMenuProps> = ({ area, open, onClose, isActive }) => (
  <Dialog open={open} title="Меню" size="sm" confirmDiscard={false} onClose={onClose}>
    <ul className={scss.menuList}>
      {NAV_SECTIONS[area].phone.menu.map((link) => {
        const active = isActive(link.href);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={scss.menuRow}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                startOver(event);
                onClose();
              }}
            >
              <span className={scss.menuIcon} aria-hidden="true">
                {link.icon}
              </span>
              <span className={scss.menuLabel}>{link.label}</span>
              <ChevronRightIcon />
            </Link>
          </li>
        );
      })}
    </ul>
    <div className={scss.menuTheme}>
      <h3 className={scss.menuHeading}>Тема</h3>
      <ThemeSwitcher wide />
    </div>
  </Dialog>
);

export default PhoneMenu;
