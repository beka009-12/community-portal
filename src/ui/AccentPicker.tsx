"use client";

import { type FC, useSyncExternalStore } from "react";
import {
  ACCENT_STORAGE_KEY,
  ACCENTS,
  type Accent,
  DEFAULT_ACCENT,
  FAVICON_ID,
  faviconHref,
  isAccent,
} from "@/src/lib/accent";
import { withoutTransitions } from "@/src/lib/without-transitions";
import { CheckIcon } from "@/src/ui/icons";
import scss from "./AccentPicker.module.scss";

const CHANGE_EVENT = "mc-accent-change";

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

// The <head> script has already put the saved colour on <html>.
const readAccent = (): Accent => {
  const value = document.documentElement.dataset.accent;
  return isAccent(value) ? value : DEFAULT_ACCENT;
};

// The server can't know the choice: no button is pressed until hydration.
const readServerAccent = (): Accent | null => null;

function applyAccent(accent: Accent) {
  const root = document.documentElement;
  withoutTransitions(() => {
    if (accent === DEFAULT_ACCENT) delete root.dataset.accent;
    else root.dataset.accent = accent;
  });
  const favicon = document.getElementById(FAVICON_ID);
  if (favicon instanceof HTMLLinkElement) favicon.href = faviconHref(accent);
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Storage is blocked: the colour still applies until the page reloads.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const LABELS: Record<Accent, string> = {
  ultramarine: "Ультрамарин",
  violet: "Фиолетовый",
  raspberry: "Малиновый",
  orange: "Оранжевый",
  amber: "Янтарный",
  lime: "Лайм",
  teal: "Бирюзовый",
  sky: "Голубой",
};

// Eight round swatches, in one row where they fit and 4×2 where they don't,
// never a last colour alone on a line. Each swatch carries its own
// data-accent, so it shows that colour as the current theme would. The
// chosen colour's name stands beside them; every name is in the button for
// screen readers and in the pointer's tooltip.
const AccentPicker: FC = () => {
  const current = useSyncExternalStore(subscribe, readAccent, readServerAccent);

  return (
    <div className={scss.frame}>
      <div className={scss.row}>
        <div className={scss.picker} role="group" aria-label="Цвет портала">
          {ACCENTS.map((accent) => (
            <button
              key={accent}
              type="button"
              className={scss.option}
              aria-pressed={current === accent}
              title={LABELS[accent]}
              onClick={() => applyAccent(accent)}
            >
              <span className={scss.swatch} data-accent={accent} aria-hidden="true">
                {current === accent && <CheckIcon />}
              </span>
              <span className={scss.label}>{LABELS[accent]}</span>
            </button>
          ))}
        </div>
        {current && (
          <p className={scss.current} aria-hidden="true">
            {LABELS[current]}
          </p>
        )}
      </div>
    </div>
  );
};

export default AccentPicker;
