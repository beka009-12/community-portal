import type { FC } from "react";
import { type CoverFit, type ICoverItem, CoverCard } from "./CoverCard";
import CoverCarousel from "./CoverCarousel";
import scss from "./Kit.module.scss";

export type { ICoverItem } from "./CoverCard";

interface ICoverGridProps {
  items: ICoverItem[];
  empty: string;
  // Team logos sit whole on the card; project covers fill it.
  fit?: CoverFit;
  // A phone: one row that swipes, with a dot per card under it.
  carousel?: boolean;
}

// Projects and teams: a card per item with its picture on top.
const CoverGrid: FC<ICoverGridProps> = ({ items, empty, fit = "cover", carousel = false }) => {
  if (items.length === 0) return <p className={scss.plainEmpty}>{empty}</p>;
  if (carousel && items.length > 1) return <CoverCarousel items={items} fit={fit} />;
  return (
    <ul className={scss.covers}>
      {items.map((item) => (
        <li key={item.key}>
          <CoverCard item={item} fit={fit} />
        </li>
      ))}
    </ul>
  );
};

export default CoverGrid;
