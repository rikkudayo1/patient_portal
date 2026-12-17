"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * Month calendar with a dot on days that have visits. "Today" is read in the
 * browser after mount, so server and client render the same markup.
 */
export default function MiniCalendar({
  visitCounts,
  selectedDate,
  onSelectDate,
  eyebrow = "QUICK LOOK",
  legendLabel = "Upcoming visit",
}: {
  visitCounts: Map<string, number>;
  selectedDate: string | null;
  onSelectDate: (dateISO: string) => void;
  eyebrow?: string;
  legendLabel?: string;
}) {
  const [todayISO, setTodayISO] = useState<string | null>(null);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const today = new Date();
      setTodayISO(toDateISO(today));
      setVisibleMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const monthDays = useMemo(() => (visibleMonth ? getMonthCells(visibleMonth) : []), [visibleMonth]);

  function changeMonth(amount: number) {
    if (!visibleMonth) return;
    setVisibleMonth(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + amount, 1));
  }

  return (
    <section aria-label="Appointment calendar" className="mini-calendar">
      <div className="mini-calendar-header">
        <div><p className="eyebrow">{eyebrow}</p><h2>{visibleMonth ? formatMonth(visibleMonth) : "Calendar"}</h2></div>
        <div className="calendar-month-controls">
          <button aria-label="Previous month" className="calendar-month-button" disabled={!visibleMonth} onClick={() => changeMonth(-1)} type="button"><ChevronLeft size={17} /></button>
          <button aria-label="Next month" className="calendar-month-button" disabled={!visibleMonth} onClick={() => changeMonth(1)} type="button"><ChevronRight size={17} /></button>
        </div>
      </div>
      {visibleMonth ? (
        <>
          <div aria-hidden="true" className="calendar-weekdays">{weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}</div>
          <div aria-label={`${formatMonth(visibleMonth)} dates`} className="calendar-days">
            {monthDays.map((day, index) => {
              if (!day) return <span aria-hidden="true" className="calendar-day-placeholder" key={`blank-${index}`} />;

              const count = visitCounts.get(day.dateISO) ?? 0;
              const isToday = day.dateISO === todayISO;
              const isSelected = day.dateISO === selectedDate;
              const classes = ["calendar-day", isToday && "calendar-day-today", isSelected && "calendar-day-selected"].filter(Boolean).join(" ");
              const spokenDate = formatCalendarDate(day.dateISO);
              const visitLabel = count === 1 ? "1 appointment" : `${count} appointments`;

              return (
                <button
                  aria-current={isToday ? "date" : undefined}
                  aria-label={count > 0 ? `${spokenDate}, ${visitLabel}` : spokenDate}
                  aria-pressed={isSelected}
                  className={classes}
                  key={day.dateISO}
                  onClick={() => onSelectDate(day.dateISO)}
                  type="button"
                >
                  <span>{day.day}</span>
                  {count > 0 && <span aria-hidden="true" className="calendar-day-dot" />}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div aria-live="polite" className="calendar-loading">Loading calendar…</div>
      )}
      <div className="calendar-legend"><span><i className="calendar-legend-dot" />{legendLabel}</span><span><i className="calendar-legend-today" />Today</span></div>
    </section>
  );
}

export function countVisitsByDate(items: { dateISO: string }[]) {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(item.dateISO, (counts.get(item.dateISO) ?? 0) + 1);
  return counts;
}

export function toDateISO(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatCalendarDate(dateISO: string) {
  const [year, month, day] = dateISO.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function getMonthCells(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const leadingBlanks = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = Math.ceil((leadingBlanks + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - leadingBlanks + 1;
    return day < 1 || day > daysInMonth ? null : { day, dateISO: toDateISO(new Date(year, monthIndex, day)) };
  });
}

function formatMonth(date: Date) {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
