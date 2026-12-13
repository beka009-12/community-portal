import type { FC } from "react";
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

// The accent banners' pattern (dashboards, profile): snowflakes a step off
// the fill, like a pressed button. Decoration only.
const HeroSnow: FC = () => (
  <svg className={scss.heroSnow} viewBox="0 0 640 280" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {FLAKES.map((flake) => (
        <Flake key={`${flake.x}-${flake.y}`} {...flake} />
      ))}
    </g>
  </svg>
);

export default HeroSnow;
