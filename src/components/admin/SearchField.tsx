"use client";

import { type FC, useEffect, useEffectEvent, useState } from "react";
import form from "@/src/ui/form/form.module.scss";
import scss from "./Admin.module.scss";

const SEARCH_DELAY_MS = 300;

interface ISearchFieldProps {
  id: string;
  label: string;
  placeholder: string;
  // The search the list currently shows.
  value: string;
  onSearch: (value: string) => void;
}

// Type freely: the list follows a moment after the last key.
const SearchField: FC<ISearchFieldProps> = ({ id, label, placeholder, value, onSearch }) => {
  const [query, setQuery] = useState(value);
  const search = useEffectEvent(onSearch);

  useEffect(() => {
    const next = query.trim();
    if (next === value) return;
    const timer = setTimeout(() => search(next), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [query, value]);

  return (
    <div className={`${form.field} ${scss.search}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
    </div>
  );
};

export default SearchField;
