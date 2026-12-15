"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import {
  getTodayISO,
  isDateInPast,
  isValidISODate,
  parseISODate,
  toISODateString,
} from "../utils/date.utils";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface BookingCalendarProps {
  value?: string;
  onChange: (date: string) => void;
  error?: string;
}

export function BookingCalendar({ value, onChange, error }: BookingCalendarProps) {
  const todayISO = getTodayISO();
  const today = useMemo(() => parseISODate(todayISO), [todayISO]);

  const [viewDate, setViewDate] = useState(() => {
    const initial = value && isValidISODate(value) ? parseISODate(value) : today;
    return new Date(initial.getFullYear(), initial.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const canGoPrev =
    year > today.getFullYear() ||
    (year === today.getFullYear() && month > today.getMonth());

  const cells = useMemo(() => {
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const result: (Date | null)[] = Array.from({ length: firstWeekday }, () => null);
    for (let day = 1; day <= daysInMonth; day++) {
      result.push(new Date(year, month, day));
    }
    while (result.length % 7 !== 0) result.push(null);
    return result;
  }, [year, month]);

  function changeMonth(delta: number) {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  const selectedLabel =
    value && isValidISODate(value)
      ? parseISODate(value).toLocaleDateString("en-KE", {
          weekday: "short",
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null;

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        Preferred visit date <span className="text-red-500">*</span>
      </span>

      <div
        className={`rounded-xl border p-3 bg-white dark:bg-gray-800 ${
          error
            ? "border-red-400 dark:border-red-800"
            : "border-gray-300 dark:border-gray-700"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            disabled={!canGoPrev}
            aria-label="Previous month"
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700
              text-gray-600 dark:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed
              disabled:hover:bg-transparent"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
            <CalendarDays size={14} className="text-blue-600 dark:text-blue-400" />
            {MONTH_NAMES[month]} {year}
          </div>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700
              text-gray-600 dark:text-gray-300"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS.map((day) => (
            <span
              key={day}
              className="text-center text-[11px] font-medium text-gray-400 dark:text-gray-500 py-1"
            >
              {day}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, index) => {
            if (!day) return <span key={`blank-${index}`} aria-hidden="true" />;

            const iso = toISODateString(day);
            const past = isDateInPast(day, today);
            const isToday = iso === todayISO;
            const selected = value === iso;

            return (
              <button
                key={iso}
                type="button"
                disabled={past}
                aria-disabled={past}
                aria-pressed={selected}
                aria-label={
                  past
                    ? `${iso} — unavailable, past date`
                    : `${iso}${selected ? " — selected" : ""}`
                }
                title={past ? "Past dates are not available" : undefined}
                onClick={() => {
                  if (!past) onChange(iso);
                }}
                className={`h-9 rounded-lg text-xs font-medium transition-colors ${
                  past
                    ? "text-gray-300 dark:text-gray-700 line-through decoration-gray-300 dark:decoration-gray-600 cursor-not-allowed"
                    : selected
                    ? "bg-blue-600 text-white shadow-sm"
                    : isToday
                    ? "text-blue-700 dark:text-blue-300 ring-1 ring-inset ring-blue-400 dark:ring-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700"
                    : "text-gray-700 dark:text-gray-200 hover:bg-blue-50 dark:hover:bg-gray-700"
                }`}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
          <span className="text-[11px] text-gray-400 dark:text-gray-500">
            Past dates are unavailable
          </span>
          {selectedLabel && (
            <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
              Selected: {selectedLabel}
            </span>
          )}
        </div>
      </div>

      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}
