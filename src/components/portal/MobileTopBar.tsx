"use client";

import { type FC, type ReactNode, Suspense } from "react";
import Link from "next/link";
import { useNewRequests } from "@/src/api/client-requests";
import { useUnreadNotifications } from "@/src/api/notifications";
import { type DashboardArea, type DashboardLink, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import MotionLogo from "@/src/ui/MotionLogo";
import { startOver } from "./back-trail";
import { useActiveHref } from "./PortalRail";
import scss from "./MobileNav.module.scss";

const PROFILE_HREF = "/account/profile";

interface ICornerProps {
  link: DashboardLink;
  active: boolean;
}

interface ICountedCornerProps extends ICornerProps {
  count: number | undefined;
  // Read after the count: «Уведомления, непрочитанных: 2».
  countLabel: string;
}

const Corner: FC<ICountedCornerProps> = ({ link, active, count, countLabel }) => (
  <Link
    href={link.href}
    className={scss.round}
    aria-label={count ? `${link.label}, ${countLabel}: ${count}` : link.label}
    aria-current={active ? "page" : undefined}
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

// The same queries as the rail's badges: one request for both.
const UnreadCorner: FC<ICornerProps> = (props) => (
  <Corner {...props} count={useUnreadNotifications().data?.count} countLabel="непрочитанных" />
);

const RequestsCorner: FC<ICornerProps> = (props) => (
  <Corner {...props} count={useNewRequests().data?.count} countLabel="новых" />
);

interface IBarProps {
  area: DashboardArea;
  // The avatar, rendered on the server (TopBarFace).
  face: ReactNode;
  isActive?: (href: string) => boolean;
}

const NEVER = () => false;

const Bar: FC<IBarProps> = ({ area, face, isActive = NEVER }) => {
  const { label, homeHref, phone } = NAV_SECTIONS[area];
  const CornerLink = phone.corner.badge === "new-requests" ? RequestsCorner : UnreadCorner;
  const profileActive = isActive(PROFILE_HREF);

  return (
    <header className={scss.topBar}>
      <Link href={homeHref} className={scss.brand} aria-label={`Motion Community, ${label}: главная`} onClick={startOver}>
        <MotionLogo />
        {area === "admin" && (
          <span className={scss.areaChip} aria-hidden="true">
            {label}
          </span>
        )}
      </Link>
      <CornerLink link={phone.corner} active={isActive(phone.corner.href)} />
      <Link
        href={PROFILE_HREF}
        className={`${scss.round} ${scss.roundFace}`}
        aria-label="Профиль"
        aria-current={profileActive ? "page" : undefined}
        onClick={startOver}
      >
        {face}
      </Link>
    </header>
  );
};

const ActiveBar: FC<IBarProps> = ({ area, face }) => (
  <Bar area={area} face={face} isActive={useActiveHref(NAV_SECTIONS[area].homeHref)} />
);

interface IMobileTopBarProps {
  area: DashboardArea;
  face: ReactNode;
}

// A phone's top bar (below $nav): the logo home, the notifications or the
// requests, the profile. Reads the URL, so the plain bar stands in while
// Next prerenders the frame.
const MobileTopBar: FC<IMobileTopBarProps> = ({ area, face }) => (
  <Suspense fallback={<Bar area={area} face={face} />}>
    <ActiveBar area={area} face={face} />
  </Suspense>
);

export default MobileTopBar;
