"use client";

import type { FC } from "react";
import { useHydrated } from "@/src/lib/use-hydrated";
import scss from "./Kit.module.scss";

const LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const MONTH = new Intl.DateTimeFormat("ru-RU", { month: "long" });

interface IDay {
  label: string;
  date?: number;
  // Local "YYYY-MM-DD", to match the marks.
  iso?: string;
  today: boolean;
}

const isoOf = (day: Date): string =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

// Monday to Sunday of the week we're in.
function thisWeek(now: Date): IDay[] {
  const shift = (now.getDay() + 6) % 7;
  return LABELS.map((label, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - shift + index);
    return { label, date: day.getDate(), iso: isoOf(day), today: index === shift };
  });
}

const monthTitle = (now: Date): string => {
  const month = MONTH.format(now);
  return `${month.charAt(0).toUpperCase()}${month.slice(1)}, ${now.getFullYear()}`;
};

interface IWeekCalendarProps {
  // Days to dot, "YYYY-MM-DD": the cabinet marks its tasks' due dates. The
  // admin's shows only the week and today (user, 2026-10-27).
  marks?: readonly string[];
  // Said under the week when some day is marked.
  marksNote?: string;
}

// The date is the visitor's own, so it appears after hydration: the
// server's clock and time zone may differ.
const WeekCalendar: FC<IWeekCalendarProps> = ({ marks = [], marksNote }) => {
  const hydrated = useHydrated();
  const now = hydrated ? new Date() : null;
  const days: IDay[] = now ? thisWeek(now) : LABELS.map((label) => ({ label, today: false }));
  const marked = new Set(marks);
  const anyMarked = days.some((day) => day.iso && marked.has(day.iso));

  return (
    <>
      <h2 className={scss.calendarTitle}>{now ? monthTitle(now) : " "}</h2>
      <ol className={scss.week}>
        {days.map((day) => {
          const mark = day.iso !== undefined && marked.has(day.iso);
          return (
            <li key={day.label} className={`${scss.day} ${day.today ? scss.today : ""}`} aria-current={day.today ? "date" : undefined}>
              <span className={scss.dayLabel}>{day.label}</span>
              <span className={scss.dayNumber}>{day.date ?? ""}</span>
              {marks.length > 0 && <span className={`${scss.dayMark} ${mark ? scss.dayMarked : ""}`} aria-hidden="true" />}
              {mark && <span className={scss.srOnly}>, есть срок</span>}
            </li>
          );
        })}
      </ol>
      {anyMarked && marksNote && <p className={scss.calendarNote}>{marksNote}</p>}
    </>
  );
};

export default WeekCalendar;
