import type { FC } from "react";
import scss from "./Kit.module.scss";

// API.md: every list comes in pages of 20.
const PAGE_SIZE = 20;

type PageSlot = number | "gap";

// Every page when there are few; otherwise the ends and the neighbours.
const slotsFor = (page: number, pages: number): PageSlot[] => {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((value) => value >= 1 && value <= pages));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((value, index) => (index > 0 && value - sorted[index - 1] > 1 ? ["gap" as const, value] : [value]));
};

interface IPortalPagerProps {
  page: number;
  count: number;
  onPage: (page: number) => void;
  // On the grey page under a grid, not inside a card.
  bare?: boolean;
}

const PortalPager: FC<IPortalPagerProps> = ({ page, count, onPage, bare = false }) => {
  const pages = Math.ceil(count / PAGE_SIZE);
  if (pages <= 1) return null;
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, count);

  return (
    <nav className={`${scss.pager} ${bare ? scss.pagerBare : ""}`} aria-label="Страницы списка">
      <ul className={scss.pages}>
        {slotsFor(page, pages).map((slot, index) =>
          slot === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={slot}>
              <button
                type="button"
                className={scss.page}
                aria-current={slot === page ? "page" : undefined}
                aria-label={`Страница ${slot}`}
                onClick={() => slot !== page && onPage(slot)}
              >
                {slot}
              </button>
            </li>
          ),
        )}
      </ul>
      <span>
        {from}–{to} из {count.toLocaleString("ru-RU")}
      </span>
    </nav>
  );
};

export default PortalPager;
