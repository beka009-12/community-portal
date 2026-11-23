"use client";

import { type FC, useRef, useState } from "react";
import { type CoverFit, type ICoverItem, CoverCard } from "./CoverCard";
import scss from "./Kit.module.scss";

interface ICoverCarouselProps {
  items: ICoverItem[];
  fit: CoverFit;
}

// The grid on a wide screen; on a phone one row that swipes card by card,
// with a dot per card under it (spec 2026-11-23). The dots say where the
// row is and jump to a card.
const CoverCarousel: FC<ICoverCarouselProps> = ({ items, fit }) => {
  const rowRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  // One card's step: its width and the gap after it.
  const step = (row: HTMLUListElement): number => {
    const [first, second] = row.children;
    if (!(first instanceof HTMLElement)) return row.clientWidth;
    return second instanceof HTMLElement ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const handleScroll = () => {
    const row = rowRef.current;
    if (!row) return;
    const at = Math.round(row.scrollLeft / step(row));
    setCurrent(Math.min(Math.max(at, 0), items.length - 1));
  };

  const go = (index: number) => {
    const row = rowRef.current;
    if (!row) return;
    const smooth = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    row.scrollTo({ left: index * step(row), behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
      <ul ref={rowRef} className={`${scss.covers} ${scss.coversCarousel}`} onScroll={handleScroll}>
        {items.map((item) => (
          <li key={item.key}>
            <CoverCard item={item} fit={fit} />
          </li>
        ))}
      </ul>
      <div className={scss.dots}>
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            className={scss.dot}
            aria-label={`${item.title}, ${index + 1} из ${items.length}`}
            aria-current={index === current ? "true" : undefined}
            onClick={() => go(index)}
          />
        ))}
      </div>
    </>
  );
};

export default CoverCarousel;
