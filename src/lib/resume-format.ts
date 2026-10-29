import { plural } from "./plural";

const MONTHS = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})/;

// API dates are "YYYY-MM-DD". Parsed by hand: new Date() would shift them
// by the time zone.
const parts = (iso: string) => {
  const match = ISO_DATE.exec(iso);
  if (!match) return null;
  const month = MONTHS[Number(match[2]) - 1];
  return month ? { year: match[1], month, day: String(Number(match[3])) } : null;
};

export const formatDay = (iso: string): string => {
  const date = parts(iso);
  return date ? `${date.day} ${date.month} ${date.year}` : iso;
};

// The year only when it isn't this one: "30 окт", "3 янв 2027".
export const formatDayShort = (iso: string): string => {
  const date = parts(iso);
  if (!date) return iso;
  return date.year === String(new Date().getFullYear()) ? `${date.day} ${date.month}` : `${date.day} ${date.month} ${date.year}`;
};

const MONTHS_FULL = [
  "январь",
  "февраль",
  "март",
  "апрель",
  "май",
  "июнь",
  "июль",
  "август",
  "сентябрь",
  "октябрь",
  "ноябрь",
  "декабрь",
];

// Months since year 0: "2026-10-05" → 2026 * 12 + 9.
const monthIndex = (iso: string): number | null => {
  const match = ISO_DATE.exec(iso);
  return match ? Number(match[1]) * 12 + Number(match[2]) - 1 : null;
};

// Non-breaking space: a period wraps at its dash, never inside "март 2024".
const fullMonth = (index: number) => `${MONTHS_FULL[index % 12]} ${Math.floor(index / 12)}`;

// "Октябрь 2026 – сейчас", "Март 2022 – август 2024"; a job that started and
// ended in one month is just that month.
export const formatWorkPeriod = (start: string, end: string | null | undefined): string => {
  const from = monthIndex(start);
  if (from === null) return start;
  const to = end ? monthIndex(end) : null;
  const text = !end
    ? `${fullMonth(from)} – сейчас`
    : to === null || to === from
      ? fullMonth(from)
      : `${fullMonth(from)} – ${fullMonth(to)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Counted the way hh.ru does, both months included: October to October is
// a month. "1 год 3 месяца", "7 месяцев".
export const workDuration = (start: string, end: string | null | undefined): string => {
  const from = monthIndex(start);
  const today = new Date();
  const to = end ? monthIndex(end) : today.getFullYear() * 12 + today.getMonth();
  if (from === null || to === null || to < from) return "";
  const months = to - from + 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [
    years > 0 ? `${years} ${plural(years, "год", "года", "лет")}` : "",
    rest > 0 ? `${rest} ${plural(rest, "месяц", "месяца", "месяцев")}` : "",
  ]
    .filter(Boolean)
    .join(" ");
};

export const formatYears = (start: number, end: number | null | undefined, studyingNow: boolean | undefined): string =>
  `${start} – ${studyingNow || !end ? "учусь" : end}`;

export const newestFirst = <T>(rows: readonly T[], key: (row: T) => string | number): T[] =>
  [...rows].sort((a, b) => String(key(b)).localeCompare(String(key(a))));
