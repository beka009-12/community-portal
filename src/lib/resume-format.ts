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

// Non-breaking spaces: a period wraps at its dash, never inside "фев 2024".
export const formatMonth = (iso: string): string => {
  const date = parts(iso);
  return date ? `${date.month} ${date.year}` : iso;
};

export const formatDay = (iso: string): string => {
  const date = parts(iso);
  return date ? `${date.day} ${date.month} ${date.year}` : iso;
};

export const formatPeriod = (start: string, end: string | null | undefined): string =>
  `${formatMonth(start)} — ${end ? formatMonth(end) : "сейчас"}`;

export const formatYears = (start: number, end: number | null | undefined, studyingNow: boolean | undefined): string =>
  `${start} — ${studyingNow || !end ? "учусь" : end}`;

export const newestFirst = <T>(rows: readonly T[], key: (row: T) => string | number): T[] =>
  [...rows].sort((a, b) => String(key(b)).localeCompare(String(key(a))));

// "…/media/resume/cv%20final.pdf" → "cv final.pdf"
export const fileName = (url: string): string => {
  const last = url.split("?")[0].split("/").pop() ?? url;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
};
