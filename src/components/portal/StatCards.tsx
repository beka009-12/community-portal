import type { FC } from "react";
import Link from "next/link";
import scss from "./Kit.module.scss";

export interface IStat {
  label: string;
  value: number | undefined;
  caption?: string;
  // Needs attention: the card turns light blue.
  hot?: boolean;
  // The list the number counts: the whole card opens it.
  href?: string;
}

// Not loaded yet: an ellipsis, not a dash.
export const formatCount = (value: number | undefined): string =>
  value === undefined ? "…" : value.toLocaleString("ru-RU");

interface IStatCardsProps {
  stats: IStat[];
}

const StatCards: FC<IStatCardsProps> = ({ stats }) => (
  <div className={scss.stats}>
    {stats.map((stat) => {
      const className = `${scss.stat} ${stat.hot ? scss.statHot : ""} ${stat.href ? scss.statLink : ""}`;
      const body = (
        <>
          <span className={scss.statLabel}>{stat.label}</span>
          <span className={scss.number}>{formatCount(stat.value)}</span>
          {stat.caption && <span className={scss.statCaption}>{stat.caption}</span>}
        </>
      );
      return stat.href ? (
        <Link key={stat.label} href={stat.href} className={className} aria-busy={stat.value === undefined}>
          {body}
        </Link>
      ) : (
        <div key={stat.label} className={className} aria-busy={stat.value === undefined}>
          {body}
        </div>
      );
    })}
  </div>
);

export default StatCards;
