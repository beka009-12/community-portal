"use client";

import { type FC, type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import type { Choice } from "@/src/api/choices";
import { useHydrated } from "@/src/lib/use-hydrated";
import { SearchIcon } from "@/src/ui/icons";
import Select from "@/src/ui/Select";
import { formatCount } from "./StatCards";
import scss from "./Kit.module.scss";

const SEARCH_DELAY_MS = 300;

interface IToolbarProps {
  children: ReactNode;
  // The pills take a line of their own, search and selects go under them.
  stacked?: boolean;
  className?: string;
}

// Above a list: the filter pills first, then search and selects.
export const Toolbar: FC<IToolbarProps> = ({ children, stacked = false, className = "" }) => (
  <div className={`${scss.toolbar} ${stacked ? scss.toolbarStacked : ""} ${className}`}>{children}</div>
);

export interface IPillOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  // Before the label, e.g. a board column's status pie.
  icon?: ReactNode;
}

interface IFilterPillsProps<T extends string> {
  label: string;
  options: IPillOption<T>[];
  // null: the URL holds a filter none of the pills stands for.
  value: T | null;
  onChange: (value: T) => void;
  className?: string;
}

// Keeps the chosen pill in view when the line scrolls sideways (a phone):
// only the line moves, never the page. Measured again whenever the pills'
// widths change (`layout`: their counts arrive after hydration).
const useChosenInView = (layout: string) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const group = ref.current;
    const pill = group?.querySelector('[aria-pressed="true"]');
    if (!group || !pill) return;
    const edge = 16;
    const line = group.getBoundingClientRect();
    const box = pill.getBoundingClientRect();
    if (box.left < line.left + edge) group.scrollLeft += box.left - line.left - edge;
    else if (box.right > line.right - edge) group.scrollLeft += box.right - line.right + edge;
  }, [layout]);

  return ref;
};

// One pill on at a time, each with its count. Counts can share a query with
// the rail's badge, so they wait for hydration (see useHydrated).
export function FilterPills<T extends string>({ label, options, value, onChange, className = "" }: IFilterPillsProps<T>) {
  const hydrated = useHydrated();
  const ref = useChosenInView(`${value}:${hydrated ? options.map((option) => option.count ?? "").join() : ""}`);
  return (
    <div ref={ref} className={`${scss.pills} ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={scss.pill}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
          {hydrated && option.count !== undefined && <span className={scss.pillCount}>{formatCount(option.count)}</span>}
        </button>
      ))}
    </div>
  );
}

interface IPillSearchProps {
  label: string;
  placeholder: string;
  // The search the list currently shows.
  value: string;
  onSearch: (value: string) => void;
}

// Type freely: the list follows a moment after the last key.
export const PillSearch: FC<IPillSearchProps> = ({ label, placeholder, value, onSearch }) => {
  const [query, setQuery] = useState(value);
  const search = useEffectEvent(onSearch);

  useEffect(() => {
    const next = query.trim();
    if (next === value) return;
    const timer = setTimeout(() => search(next), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, value]);

  return (
    <label className={scss.search}>
      <SearchIcon />
      <input
        type="search"
        aria-label={label}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </label>
  );
};

interface ISelectPillProps {
  label: string;
  value: string;
  allLabel: string;
  options: Choice[];
  onChange: (value: string) => void;
  className?: string;
}

export const SelectPill: FC<ISelectPillProps> = ({ label, value, allLabel, options, onChange, className = "" }) => (
  <Select
    look="pill"
    className={`${scss.selectPill} ${className}`}
    aria-label={label}
    value={value}
    onChange={onChange}
    options={[{ value: "", label: allLabel }, ...options]}
  />
);
