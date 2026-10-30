import type { FC } from "react";
import scss from "./MotionLogo.module.scss";

interface IMotionLogoProps {
  className?: string;
}

// Drawn in currentColor, so the mark follows the member's accent with no
// script and no flash on load. The page sets the colour (MotionLogo.module.scss).
const MotionLogo: FC<IMotionLogoProps> = ({ className }) => (
  <svg
    width={253}
    height={134}
    viewBox="0 0 253 134"
    fill="currentColor"
    stroke="currentColor"
    aria-hidden="true"
    className={className ? `${scss.MotionLogo} ${className}` : scss.MotionLogo}
  >
    <path
      d="M243.5 19C248.194 19 252 14.9706 252 10C252 5.02944 248.194 1 243.5 1C238.806 1 235 5.02944 235 10C235 14.9706 238.806 19 243.5 19Z"
      fill="none"
      strokeWidth={2}
    />
    <path
      d="M240.718 14V6.36364H243.731C244.308 6.36364 244.8 6.4668 245.208 6.67312C245.618 6.87695 245.93 7.16655 246.144 7.5419C246.36 7.91477 246.468 8.35352 246.468 8.85813C246.468 9.36523 246.359 9.80149 246.14 10.1669C245.921 10.5298 245.604 10.8082 245.189 11.0021C244.776 11.196 244.277 11.293 243.69 11.293H241.673V9.99538H243.429C243.737 9.99538 243.993 9.95312 244.197 9.86861C244.401 9.78409 244.553 9.65732 244.652 9.48828C244.754 9.31925 244.805 9.1092 244.805 8.85813C244.805 8.60458 244.754 8.3908 244.652 8.2168C244.553 8.04279 244.4 7.91104 244.194 7.82156C243.99 7.72958 243.732 7.68359 243.422 7.68359H242.333V14H240.718ZM244.842 10.5249L246.74 14H244.958L243.101 10.5249H244.842Z"
      stroke="none"
    />
    <rect x="0.5" y="41.5" width="32" height="92" />
    <path d="M104.958 100.545L104.888 78.0596C104.825 57.9459 88.5024 41.674 68.3887 41.6738H33.5029L33.6797 10.5H95.8359L118.088 37.6475L118.094 37.6543L118.1 37.6602L137.5 59.6875V133.5H104.958V100.545Z" />
    <path d="M209.958 100.545L209.888 78.0596C209.825 57.9459 193.502 41.674 173.389 41.6738H138.503L138.68 10.5H200.836L223.088 37.6475L223.094 37.6543L223.1 37.6602L242.5 59.6875V133.5H209.958V100.545Z" />
  </svg>
);

export default MotionLogo;
