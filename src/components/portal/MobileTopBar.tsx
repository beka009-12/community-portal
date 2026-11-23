"use client";

import { type FC, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useNewRequests } from "@/src/api/client-requests";
import { useMeRead } from "@/src/api/generated/endpoints/me/me";
import { useUnreadNotifications } from "@/src/api/notifications";
import { type DashboardArea, type DashboardLink, NAV_SECTIONS } from "@/src/components/dashboard/nav-sections";
import { mediaUrl } from "@/src/lib/media";
import { initials } from "@/src/lib/people";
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

const Face: FC = () => {
  const me = useMeRead();
  const src = mediaUrl(me.data?.avatar);
  return (
    <span className={scss.face} aria-hidden="true">
      {src ? <Image src={src} alt="" width={72} height={72} unoptimized /> : me.data ? initials(me.data) : null}
    </span>
  );
};

interface IBarProps {
  area: DashboardArea;
  isActive?: (href: string) => boolean;
}

const Bar: FC<IBarProps> = ({ area, isActive = () => false }) => {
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
        <Face />
      </Link>
    </header>
  );
};

const ActiveBar: FC<IBarProps> = ({ area }) => <Bar area={area} isActive={useActiveHref(NAV_SECTIONS[area].homeHref)} />;

interface IMobileTopBarProps {
  area: DashboardArea;
}

// A phone's top bar (below $nav): the logo home, the notifications or the
// requests, the profile. Reads the URL, so the plain bar stands in while
// Next prerenders the frame.
const MobileTopBar: FC<IMobileTopBarProps> = ({ area }) => (
  <Suspense fallback={<Bar area={area} />}>
    <ActiveBar area={area} />
  </Suspense>
);

export default MobileTopBar;
