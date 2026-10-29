import type { FC } from "react";
import scss from "./Kit.module.scss";

export interface IStat {
  label: string;
  value: number | undefined;
  caption?: string;
  // Needs attention: the card turns light blue.
  hot?: boolean;
}

// Not loaded yet: an ellipsis, not a dash.
export const formatCount = (value: number | undefined): string =>
  value === undefined ? "…" : value.toLocaleString("ru-RU");

interface IStatCardsProps {
  stats: IStat[];
}

const StatCards: FC<IStatCardsProps> = ({ stats }) => (
  <div className={scss.stats}>
    {stats.map((stat) => (
      <div key={stat.label} className={`${scss.stat} ${stat.hot ? scss.statHot : ""}`} aria-busy={stat.value === undefined}>
        <span className={scss.statLabel}>{stat.label}</span>
        <span className={scss.number}>{formatCount(stat.value)}</span>
        {stat.caption && <span className={scss.statCaption}>{stat.caption}</span>}
      </div>
    ))}
  </div>
);

export default StatCards;
