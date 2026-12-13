import type { CSSProperties, FC } from "react";
import { SnowflakeGlyph } from "./hero-snow";
import scss from "./page-snow.module.scss";

interface IFlake {
  // From the screen's left edge, in % of its width.
  left: number;
  size: number;
  // Seconds for one fall; negative delays, so the screen is already snowing
  // on the first frame.
  duration: number;
  delay: number;
  sway: number;
}

// Fixed, not random: the server and the browser draw the same flakes.
const FLAKES: readonly IFlake[] = [
  { left: 2, size: 12, duration: 19, delay: -3, sway: 18 },
  { left: 7, size: 8, duration: 15, delay: -11, sway: 12 },
  { left: 12, size: 14, duration: 23, delay: -7, sway: 22 },
  { left: 17, size: 9, duration: 17, delay: -14, sway: 14 },
  { left: 22, size: 11, duration: 21, delay: -2, sway: 16 },
  { left: 27, size: 7, duration: 14, delay: -9, sway: 10 },
  { left: 32, size: 13, duration: 25, delay: -18, sway: 20 },
  { left: 37, size: 8, duration: 16, delay: -5, sway: 12 },
  { left: 42, size: 10, duration: 20, delay: -13, sway: 16 },
  { left: 47, size: 15, duration: 24, delay: -1, sway: 22 },
  { left: 52, size: 8, duration: 15, delay: -8, sway: 10 },
  { left: 57, size: 12, duration: 22, delay: -16, sway: 18 },
  { left: 62, size: 9, duration: 18, delay: -4, sway: 14 },
  { left: 67, size: 14, duration: 26, delay: -20, sway: 20 },
  { left: 72, size: 7, duration: 14, delay: -6, sway: 10 },
  { left: 77, size: 11, duration: 21, delay: -12, sway: 16 },
  { left: 82, size: 9, duration: 17, delay: -2, sway: 12 },
  { left: 87, size: 13, duration: 23, delay: -15, sway: 20 },
  { left: 92, size: 8, duration: 16, delay: -10, sway: 12 },
  { left: 97, size: 12, duration: 20, delay: -6, sway: 16 },
];

// Snow over the whole page, behind the rail and the cards: it shows on the
// page's own background between them. Same switch as the banners' snow
// (data-snow on <html>, src/lib/snow.ts), and only when motion isn't reduced.
const PageSnow: FC = () => (
  <div className={scss.PageSnow} aria-hidden="true">
    {FLAKES.map(({ left, size, duration, delay, sway }) => (
      <span
        key={left}
        className={scss.column}
        style={
          {
            insetInlineStart: `${left}%`,
            "--size": `${size}px`,
            "--duration": `${duration}s`,
            "--delay": `${delay}s`,
            "--sway": `${sway}px`,
          } as CSSProperties
        }
      >
        <SnowflakeGlyph className={scss.flake} />
      </span>
    ))}
  </div>
);

export default PageSnow;
