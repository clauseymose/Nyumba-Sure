/**
 * Date helpers for booking calendars/validation.
 * All dates are handled as local calendar dates (YYYY-MM-DD) to avoid
 * UTC off-by-one errors that `toISOString()` introduces for UTC+ timezones.
 */

export function toISODateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toISODateString(new Date());
}

export function parseISODate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = parseISODate(value);
  if (Number.isNaN(date.getTime())) return false;
  return toISODateString(date) === value;
}

/** True when `date` is strictly before today's local calendar date. */
export function isDateInPast(date: Date, today: Date = new Date()): boolean {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return startOfDate < startOfToday;
}
