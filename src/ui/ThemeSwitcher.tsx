"use client";

import { type FC, type ReactNode, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, isTheme, type Theme } from "@/src/lib/theme";
import { withoutTransitions } from "@/src/lib/without-transitions";
import { CheckIcon } from "./icons";
import scss from "./ThemeSwitcher.module.scss";

const CHANGE_EVENT = "mc-theme-change";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

// The <head> script has already put the saved theme on <html>.
const readTheme = (): Theme => {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : "light";
};

// The server can't know the choice: no button is pressed until hydration.
const readServerTheme = (): Theme | null => null;

function applyTheme(theme: Theme) {
  withoutTransitions(() => {
    document.documentElement.dataset.theme = theme;
  });
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the theme still applies until the page reloads.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

interface IOption {
  value: Theme;
  label: string;
  icon: ReactNode;
}

const OPTIONS: IOption[] = [
  {
    value: "light",
    label: "Светлая",
    icon: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
  },
  {
    value: "dark",
    label: "Тёмная",
    icon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />,
  },
];

interface IThemeSwitcherProps {
  // Icons only, at any width: for narrow spots like the cabinet sidebar.
  compact?: boolean;
  // The whole width, words shown at every width.
  wide?: boolean;
}

const ThemeSwitcher: FC<IThemeSwitcherProps> = ({ compact = false, wide = false }) => {
  const current = useSyncExternalStore(subscribe, readTheme, readServerTheme);

  return (
    <div
      className={`${scss.switcher} ${compact ? scss.compact : ""} ${wide ? scss.wide : ""}`}
      role="group"
      aria-label="Тема оформления"
    >
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={scss.option}
          aria-pressed={current === option.value}
          title={compact ? option.label : undefined}
          onClick={() => applyTheme(option.value)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {option.icon}
          </svg>
          <span className={scss.label}>{option.label}</span>
        </button>
      ))}
    </div>
  );
};

// Settings: each theme as a small picture of the portal, in the member's
// colour, so the choice is seen before it's made.
export const ThemeCards: FC = () => {
  const current = useSyncExternalStore(subscribe, readTheme, readServerTheme);

  return (
    <div className={scss.cards} role="group" aria-label="Тема оформления">
      {OPTIONS.map((option) => {
        const pressed = current === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className={scss.card}
            aria-pressed={pressed}
            onClick={() => applyTheme(option.value)}
          >
            <span className={scss.sample} data-theme-sample={option.value} aria-hidden="true">
              <span className={scss.sampleRail}>
                <i />
                <i />
                <i />
              </span>
              <span className={scss.sampleMain}>
                <span className={scss.sampleTitle} />
                <span className={scss.sampleCards}>
                  <span className={scss.sampleCard}>
                    <b />
                    <b />
                    <span className={scss.sampleButton} />
                  </span>
                  <span className={scss.sampleCard}>
                    <b />
                    <b />
                    <span className={scss.sampleDot} />
                  </span>
                </span>
              </span>
            </span>
            <span className={scss.cardName}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {option.icon}
              </svg>
              {option.label}
              {pressed && (
                <span className={scss.cardCheck}>
                  <CheckIcon />
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const NEXT_THEME: Record<Theme, Theme> = { light: "dark", dark: "light" };

// «Включить тёмную тему»: the adjective agrees with «тему».
const THEME_ACCUSATIVE: Record<Theme, string> = { light: "светлую", dark: "тёмную" };

interface IThemeToggleProps {
  className: string;
}

// One button for a narrow rail: light ⇄ dark, the icon shows the current one.
export const ThemeToggle: FC<IThemeToggleProps> = ({ className }) => {
  const current = useSyncExternalStore(subscribe, readTheme, readServerTheme) ?? "light";
  const option = OPTIONS.find((item) => item.value === current) ?? OPTIONS[0];
  // The icon shows the current theme; the name says what a press does.
  const label = `Включить ${THEME_ACCUSATIVE[NEXT_THEME[current]]} тему`;

  return (
    <button type="button" className={className} aria-label={label} data-tip={label} onClick={() => applyTheme(NEXT_THEME[current])}>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {option.icon}
      </svg>
    </button>
  );
};

export default ThemeSwitcher;
