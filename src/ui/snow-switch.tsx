"use client";

import { type FC, useSyncExternalStore } from "react";
import { isSnowSeason, SNOW_CHANGE_EVENT, SNOW_STORAGE_KEY } from "@/src/lib/snow";
import Switch from "@/src/ui/switch";
import scss from "./snow-switch.module.scss";

// Another tab's choice arrives as a storage event: this page snows (or stops)
// along with it.
const subscribe = (onChange: () => void) => {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SNOW_STORAGE_KEY) return;
    showSnow(event.newValue !== "off");
    onChange();
  };
  window.addEventListener(SNOW_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SNOW_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
};

// The saved choice, not <html>'s attribute: that one is off out of season too.
const readSnow = (): boolean => {
  try {
    return localStorage.getItem(SNOW_STORAGE_KEY) !== "off";
  } catch {
    return document.documentElement.dataset.snow === "on";
  }
};

// The server knows neither the choice nor the season: nothing until hydration.
const readServerSnow = (): boolean | null => null;

function showSnow(on: boolean) {
  if (on && isSnowSeason()) document.documentElement.dataset.snow = "on";
  else delete document.documentElement.dataset.snow;
}

function applySnow(on: boolean) {
  showSnow(on);
  try {
    localStorage.setItem(SNOW_STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Storage is blocked: the choice still applies until the page reloads.
  }
  window.dispatchEvent(new Event(SNOW_CHANGE_EVENT));
}

// Shown in winter only: out of season there is no snow to turn off.
const SnowSwitch: FC = () => {
  const on = useSyncExternalStore<boolean | null>(subscribe, readSnow, readServerSnow);
  if (on === null || !isSnowSeason()) return null;

  return (
    <div className={scss.SnowSwitch}>
      <div className={scss.text}>
        <h3 className={scss.title}>Снег</h3>
        <p className={scss.description}>Падает в баннерах зимой.</p>
      </div>
      <Switch label="Падающий снег" checked={on} onChange={applySnow} />
    </div>
  );
};

export default SnowSwitch;
