import type { CSSProperties, FC } from "react";
import scss from "./Kit.module.scss";

interface IFlake {
  x: number;
  y: number;
  size: number;
  turn: number;
}

// Scattered from the corner inwards: big ones cut by the card's edge, small
// ones drifting towards the name. Coordinates are in the 640×280 view box.
const FLAKES: readonly IFlake[] = [
  { x: 470, y: -40, size: 200, turn: 8 },
  { x: 350, y: 140, size: 110, turn: 22 },
  { x: 250, y: 30, size: 60, turn: 0 },
  { x: 560, y: 190, size: 80, turn: 36 },
  { x: 150, y: 150, size: 40, turn: 14 },
  { x: 400, y: 40, size: 32, turn: 30 },
  { x: 60, y: 40, size: 26, turn: 20 },
];

// Drawn width in view-box units: the big flakes bold, the small ones still
// open between their branches.
const strokeOf = (size: number): number => Math.max(2.5, size * 0.045);

const ARMS = [0, 60, 120, 180, 240, 300];

// One arm of a six-armed flake in a 100×100 box: the spoke and two pairs of
// branches, the outer pair shorter.
const ARM = "M50 50V8M50 22l-9-9M50 22l9-9M50 36l-11-10M50 36l11-10";

const Flake: FC<IFlake> = ({ x, y, size, turn }) => (
  <g
    transform={`translate(${x} ${y}) scale(${size / 100}) rotate(${turn} 50 50)`}
    strokeWidth={(strokeOf(size) * 100) / size}
  >
    {ARMS.map((angle) => (
      <path key={angle} d={ARM} transform={`rotate(${angle} 50 50)`} />
    ))}
  </g>
);

interface ISnowflakeGlyphProps {
  className: string;
}

// A small falling flake: the same six arms, a bolder stroke for its size.
export const SnowflakeGlyph: FC<ISnowflakeGlyphProps> = ({ className }) => (
  <svg className={className} viewBox="0 0 100 100">
    <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      {ARMS.map((angle) => (
        <path key={angle} d={ARM} transform={`rotate(${angle} 50 50)`} />
      ))}
    </g>
  </svg>
);

interface IFalling {
  // From the banner's right edge, in % of its width.
  right: number;
  size: number;
  // Seconds for one fall; the delay is negative, so they are mid-fall from
  // the first frame instead of starting together at the top.
  duration: number;
  delay: number;
  // Sideways sway, px.
  sway: number;
}

// Fixed, not random: the server and the browser draw the same flakes.
const FALLING: readonly IFalling[] = [
  { right: 4, size: 14, duration: 11, delay: -2, sway: 14 },
  { right: 10, size: 9, duration: 9, delay: -6, sway: 10 },
  { right: 16, size: 12, duration: 13, delay: -9, sway: 16 },
  { right: 22, size: 8, duration: 10, delay: -1, sway: 8 },
  { right: 28, size: 16, duration: 14, delay: -11, sway: 18 },
  { right: 34, size: 10, duration: 8, delay: -4, sway: 10 },
  { right: 40, size: 13, duration: 12, delay: -7, sway: 14 },
  { right: 46, size: 8, duration: 9, delay: -3, sway: 8 },
  { right: 52, size: 11, duration: 13, delay: -12, sway: 12 },
  { right: 58, size: 9, duration: 10, delay: -8, sway: 10 },
  { right: 64, size: 12, duration: 14, delay: -5, sway: 14 },
];

// The accent banners' pattern (dashboards, profile): snowflakes a step off
// the fill, like a pressed button. Decoration only. In winter small flakes
// also fall over it (data-snow on <html>, src/lib/snow.ts); CSS alone moves
// them, and only when motion isn't reduced.
const HeroSnow: FC = () => (
  <>
    <svg className={scss.heroSnow} viewBox="0 0 640 280" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {FLAKES.map((flake) => (
          <Flake key={`${flake.x}-${flake.y}`} {...flake} />
        ))}
      </g>
    </svg>
    <span className={scss.heroFall} aria-hidden="true">
      {FALLING.map(({ right, size, duration, delay, sway }) => (
        <span
          key={right}
          className={scss.heroFallColumn}
          style={
            {
              insetInlineEnd: `${right}%`,
              "--size": `${size}px`,
              "--duration": `${duration}s`,
              "--delay": `${delay}s`,
              "--sway": `${sway}px`,
            } as CSSProperties
          }
        >
          <SnowflakeGlyph className={scss.heroFallFlake} />
        </span>
      ))}
    </span>
  </>
);

export default HeroSnow;
