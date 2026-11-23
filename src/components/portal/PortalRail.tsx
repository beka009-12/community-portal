"use client";

import { type CSSProperties, type FC, type ReactNode, Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNewRequests } from "@/src/api/client-requests";
import { useUnreadNotifications } from "@/src/api/notifications";
import { type DashboardArea, type DashboardLink, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import MotionLogo from "@/src/ui/MotionLogo";
import { startOver } from "./back-trail";
import { ThemeToggle } from "@/src/ui/ThemeSwitcher";
import scss from "./PortalShell.module.scss";

interface IRailLinkProps {
  link: DashboardLink;
  active: boolean;
}

interface ICountedLinkProps extends IRailLinkProps {
  count: number | undefined;
  // Read after the count: «Уведомления, непрочитанных: 2».
  countLabel: string;
}

// The name carries the badge's number: aria-label replaces the link's
// content, so the badge alone would go unread.
const RailLink: FC<IRailLinkProps & Partial<ICountedLinkProps>> = ({ link, active, count, countLabel }) => (
  <Link
    href={link.href}
    className={`${scss.item} ${active ? scss.itemActive : ""}`}
    aria-label={count ? `${link.label}, ${countLabel}: ${count}` : link.label}
    aria-current={active ? "page" : undefined}
    data-tip={link.label}
    // A section from the rail is a fresh start: back no longer retraces.
    onClick={startOver}
  >
    {link.icon}
    {count ? (
      <span className={scss.badge} aria-hidden="true">
        {count > 99 ? "99+" : count}
      </span>
    ) : null}
  </Link>
);

// The overview reads the same query.
const NewRequestsLink: FC<IRailLinkProps> = (props) => (
  <RailLink {...props} count={useNewRequests().data?.count} countLabel="новых" />
);

// Polled once a minute (no WebSocket in the API).
const UnreadLink: FC<IRailLinkProps> = (props) => (
  <RailLink {...props} count={useUnreadNotifications().data?.count} countLabel="непрочитанных" />
);

const COUNTED: Record<NonNullable<DashboardLink["badge"]>, FC<IRailLinkProps>> = {
  "new-requests": NewRequestsLink,
  "unread-notifications": UnreadLink,
};

interface IRailLinksProps {
  links: DashboardLink[];
  isActive?: (href: string) => boolean;
}

type ActiveStyle = CSSProperties & Record<"--active", number>;

// One white circle under the links, moved to the current one: it slides
// from section to section instead of jumping (user, 2026-10-29). Plain CSS
// by the link's index, so the sticky rail needs no measuring.
const RailLinks: FC<IRailLinksProps> = ({ links, isActive }) => {
  const active = isActive ? links.findIndex((link) => isActive(link.href)) : -1;
  const style: ActiveStyle = { "--active": Math.max(active, 0) };

  return (
    <div className={scss.links} style={style}>
      {active >= 0 && <span className={scss.activeMark} aria-hidden="true" />}
      <ul className={scss.group}>
        {links.map((link, index) => {
          const Item = link.badge ? COUNTED[link.badge] : RailLink;
          return (
            <li key={link.href}>
              <Item link={link} active={index === active} />
            </li>
          );
        })}
      </ul>
    </div>
  );
};

interface IActiveRailLinksProps {
  links: DashboardLink[];
  homeHref: string;
}

// Whether a link is the current section: the area's home only on itself,
// any other section on its own pages too. Reads the URL, so a component
// using it suspends while Next prerenders the frame.
export const useActiveHref = (homeHref: string): ((href: string) => boolean) => {
  const pathname = usePathname();
  return (href: string) => (href === homeHref ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
};

// The plain links stand in while it suspends.
const ActiveRailLinks: FC<IActiveRailLinksProps> = ({ links, homeHref }) => (
  <RailLinks links={links} isActive={useActiveHref(homeHref)} />
);

// WCAG 1.4.13: Esc hides the label under the pointer or focus without
// moving either; the next item reached shows its own again.
const useDismissibleTips = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    let hiddenOn: Element | null = null;
    const itemOf = (target: EventTarget | null) => (target instanceof Element ? target.closest("[data-tip]") : null);
    const show = () => {
      hiddenOn = null;
      delete nav.dataset.tips;
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      hiddenOn = nav.querySelector("[data-tip]:hover") ?? itemOf(document.activeElement);
      if (hiddenOn && nav.contains(hiddenOn)) nav.dataset.tips = "off";
    };
    const handleReach = (event: Event) => {
      if (itemOf(event.target) !== hiddenOn) show();
    };
    document.addEventListener("keydown", handleKey);
    nav.addEventListener("pointerover", handleReach);
    nav.addEventListener("focusin", handleReach);
    nav.addEventListener("pointerleave", show);
    return () => {
      document.removeEventListener("keydown", handleKey);
      nav.removeEventListener("pointerover", handleReach);
      nav.removeEventListener("focusin", handleReach);
      nav.removeEventListener("pointerleave", show);
    };
  }, []);

  return ref;
};

interface IPortalRailProps {
  area: DashboardArea;
  // The way to the other area and the logout; they read the session.
  account: ReactNode;
}

const PortalRail: FC<IPortalRailProps> = ({ area, account }) => {
  const { label, homeHref, navLabel, links } = NAV_SECTIONS[area];
  const ref = useDismissibleTips();
  return (
    <nav ref={ref} className={scss.rail} aria-label={navLabel}>
      <Link href={homeHref} className={scss.logo} aria-label={`Motion Community, ${label}: главная`} onClick={startOver}>
        <MotionLogo />
      </Link>
      <span className={scss.separator} aria-hidden="true" />
      <Suspense fallback={<RailLinks links={links} />}>
        <ActiveRailLinks links={links} homeHref={homeHref} />
      </Suspense>
      <span className={scss.spacer} />
      <div className={scss.group}>
        <ThemeToggle className={scss.item} />
        {account}
      </div>
    </nav>
  );
};

export default PortalRail;
