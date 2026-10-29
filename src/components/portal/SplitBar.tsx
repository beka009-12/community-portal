import type { FC } from "react";
import { formatCount } from "./StatCards";
import scss from "./Kit.module.scss";

export type BarTone = "quiet" | "tint" | "accent" | "ink";

const TONE_CLASS: Record<BarTone, string> = {
  quiet: scss.toneQuiet,
  tint: scss.toneTint,
  accent: scss.toneAccent,
  ink: scss.toneInk,
};

export interface IBarPart {
  label: string;
  value: number | undefined;
  tone: BarTone;
}

interface ISplitBarProps {
  // Read aloud instead of the picture, e.g. «Задачи по колонкам».
  label: string;
  parts: IBarPart[];
  // Under the bar: «12%» instead of the count.
  percent?: boolean;
}

// One bar split into parts, with the numbers under it. The legend carries
// the values; the bar is only a glance.
const SplitBar: FC<ISplitBarProps> = ({ label, parts, percent = false }) => {
  const total = parts.reduce((sum, part) => sum + (part.value ?? 0), 0);
  const share = (value: number | undefined) => (total > 0 && value ? (value / total) * 100 : 0);

  return (
    <>
      <div className={scss.bar} role="img" aria-label={label}>
        {parts.map((part) =>
          share(part.value) > 0 ? (
            <span key={part.label} className={TONE_CLASS[part.tone]} style={{ flexGrow: share(part.value) }} />
          ) : null,
        )}
      </div>
      <ul className={scss.legend}>
        {parts.map((part) => (
          <li key={part.label}>
            <small>
              <span className={`${scss.swatch} ${TONE_CLASS[part.tone]}`} aria-hidden="true" />
              {part.label}
            </small>
            <b>{percent ? (part.value === undefined ? "…" : `${Math.round(share(part.value))}%`) : formatCount(part.value)}</b>
          </li>
        ))}
      </ul>
    </>
  );
};

export default SplitBar;
