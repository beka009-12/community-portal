"use client";

import { type FC, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { DashboardArea } from "@/src/components/dashboard/nav-sections";
import { useHydrated } from "@/src/lib/use-hydrated";
import { AdminIcon, CloseIcon, ProfileIcon } from "@/src/ui/icons";
import scss from "./AreaToast.module.scss";

// The area this tab was in last. Per tab, so another tab's switch doesn't
// show up here.
const AREA_STORAGE_KEY = "mc-area";
const SHOWN_MS = 4000;
const LEAVE_MS = 180;
// The live region is on the page first, the words come a beat later: a
// screen reader only reads what changes in it.
const ENTER_DELAY_MS = 150;

const COPY: Record<DashboardArea, { title: string; body: string }> = {
  account: { title: "Вы в личном кабинете", body: "Здесь ваши задачи, проекты и профиль." },
  admin: { title: "Вы в админке", body: "Здесь заявки, пользователи, команды и проекты." },
};

const ICONS: Record<DashboardArea, FC> = {
  account: ProfileIcon,
  admin: AdminIcon,
};

interface IAreaToastProps {
  area: DashboardArea;
}

// An admin moves between the admin and their own cabinet, and the two
// frames look alike: a short note says which one they're in now, whichever
// way they came (the rail, a link, the browser's back button).
const AreaToast: FC<IAreaToastProps> = ({ area }) => {
  const hydrated = useHydrated();
  const [shown, setShown] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  // Mounted and on screen: the router keeps the other area hidden for the
  // back button, and runs this effect again when it comes back.
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    let previous: string | null;
    try {
      previous = sessionStorage.getItem(AREA_STORAGE_KEY);
      sessionStorage.setItem(AREA_STORAGE_KEY, area);
    } catch {
      // Storage is blocked: no way to tell where the admin came from.
      return;
    }
    if (previous !== null && previous !== area) {
      // Not cleared on cleanup: Strict Mode runs this twice, and the second
      // run finds this area already written.
      setTimeout(() => {
        if (active.current) setShown(true);
      }, ENTER_DELAY_MS);
    }
    return () => {
      active.current = false;
      // Hidden: nothing left over for when the admin comes back.
      setShown(false);
      setLeaving(false);
      setPaused(false);
    };
  }, [area]);

  useEffect(() => {
    if (!shown || paused || leaving) return;
    const timer = setTimeout(() => setLeaving(true), SHOWN_MS);
    return () => clearTimeout(timer);
  }, [shown, paused, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      setShown(false);
      setLeaving(false);
    }, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (!hydrated) return null;
  const { title, body } = COPY[area];
  const Icon = ICONS[area];

  return createPortal(
    <div className={scss.region}>
      <p role="status" className={scss.srOnly}>
        {shown ? `${title}. ${body}` : ""}
      </p>
      {shown && (
        <div
          className={`${scss.toast} ${leaving ? scss.leaving : ""}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <span className={scss.icon} aria-hidden="true">
            <Icon />
          </span>
          <span className={scss.text} aria-hidden="true">
            <b>{title}</b>
            <span>{body}</span>
          </span>
          <button type="button" className={scss.close} aria-label="Скрыть уведомление" onClick={() => setLeaving(true)}>
            <CloseIcon />
          </button>
        </div>
      )}
    </div>,
    document.body,
  );
};

export default AreaToast;
