const TIME = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const DAY = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
const DAY_YEAR = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric" });

const startOfDay = (date: Date): number => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

// "только что", "13 мин назад", "2 ч назад", "вчера в 12:57", "25 окт. в 9:10".
// Reads the clock: render it after hydration, the server's time zone differs.
export function formatAgo(iso: string | undefined, now: Date): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} мин назад`;
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days === 0) return `${Math.floor(minutes / 60)} ч назад`;
  if (days === 1) return `вчера в ${TIME.format(date)}`;
  const day = date.getFullYear() === now.getFullYear() ? DAY.format(date) : DAY_YEAR.format(date);
  return `${day} в ${TIME.format(date)}`;
}
