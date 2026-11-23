"use client";

import { type FC, useEffect, useId, useRef, useState } from "react";
import { isoDay, monthGrid, shiftMonth } from "@/src/lib/month-grid";
import { useHydrated } from "@/src/lib/use-hydrated";
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/src/ui/icons";
import scss from "./MonthCalendar.module.scss";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const TODAY = new Intl.DateTimeFormat("ru-RU", { weekday: "short", day: "numeric", month: "long" });
const MONTH = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" });

const capitalize = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

// «пн, 23 ноября» → «Пн, 23 ноября»; «ноябрь 2026 г.» → «Ноябрь 2026».
const todayLabel = (date: Date): string => capitalize(TODAY.format(date));
const monthLabel = (year: number, month: number): string =>
  capitalize(MONTH.format(new Date(year, month, 1)).replace(/\s*г\.$/, ""));

interface IMonthCalendarProps {
  // Days to dot, "YYYY-MM-DD": the cabinet marks its tasks' due dates.
  marks?: readonly string[];
  // Under the month, when one of its days is marked.
  marksNote?: string;
}

interface IShown {
  year: number;
  month: number;
}

// Beside the dashboard's title: today as a pill, the month under it on a
// press (spec 2026-11-23). The date is the visitor's own, so it appears
// after hydration: the server's clock and time zone may differ.
const MonthCalendar: FC<IMonthCalendarProps> = ({ marks = [], marksNote }) => {
  const hydrated = useHydrated();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<IShown | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const now = hydrated ? new Date() : null;
  const today = now ? isoDay(now) : "";

  // A tap elsewhere or Esc folds it; Esc puts focus back on the pill.
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  // Opens on the month we're in.
  const toggle = () => {
    if (!open && now) setShown({ year: now.getFullYear(), month: now.getMonth() });
    setOpen((value) => !value);
  };

  const step = (by: number) => setShown((current) => current && shiftMonth(current.year, current.month, by));

  const marked = new Set(marks);
  const days = shown ? monthGrid(shown.year, shown.month) : [];
  const anyMarked = days.some((day) => day !== null && marked.has(day));

  return (
    <div ref={rootRef} className={scss.MonthCalendar}>
      <button
        ref={buttonRef}
        type="button"
        className={scss.pill}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={now ? `Календарь, сегодня ${todayLabel(now)}` : "Календарь"}
        disabled={!now}
        onClick={toggle}
      >
        <CalendarIcon />
        <span>{now ? todayLabel(now) : "Сегодня"}</span>
        <ChevronDownIcon />
      </button>

      {open && shown && (
        <div id={panelId} className={scss.panel} role="group" aria-label="Календарь">
          <div className={scss.head}>
            <button type="button" className={scss.arrow} aria-label="Предыдущий месяц" onClick={() => step(-1)}>
              <ChevronLeftIcon />
            </button>
            <h2 className={scss.month} aria-live="polite">
              {monthLabel(shown.year, shown.month)}
            </h2>
            <button type="button" className={scss.arrow} aria-label="Следующий месяц" onClick={() => step(1)}>
              <ChevronRightIcon />
            </button>
          </div>
          <ol className={scss.grid}>
            {WEEKDAYS.map((label) => (
              <li key={label} className={scss.weekday} aria-hidden="true">
                {label}
              </li>
            ))}
            {days.map((day, index) => {
              if (day === null) return <li key={`lead-${index}`} aria-hidden="true" />;
              const isToday = day === today;
              const mark = marked.has(day);
              return (
                <li key={day} className={`${scss.day} ${isToday ? scss.today : ""}`} aria-current={isToday ? "date" : undefined}>
                  <span className={scss.number}>{Number(day.slice(8))}</span>
                  {mark && <span className={scss.mark} aria-hidden="true" />}
                  {mark && <span className={scss.srOnly}>, есть срок</span>}
                </li>
              );
            })}
          </ol>
          {anyMarked && marksNote && <p className={scss.note}>{marksNote}</p>}
        </div>
      )}
    </div>
  );
};

export default MonthCalendar;
