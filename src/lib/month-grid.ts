// The calendar's month: local dates as "YYYY-MM-DD", the week from Monday.

export const isoDay = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// The month's days, led by a null for each weekday before the 1st.
export const monthGrid = (year: number, month: number): (string | null)[] => {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: days }, (_, index) => isoDay(new Date(year, month, index + 1))),
  ];
};

// The month before or after, the year turning with it.
export const shiftMonth = (year: number, month: number, step: number): { year: number; month: number } => {
  const date = new Date(year, month + step, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};
