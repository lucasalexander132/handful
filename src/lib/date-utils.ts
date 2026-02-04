import { format, addDays as addDaysFns, isToday as isTodayFns, parseISO, startOfDay } from 'date-fns';

// Get current local date in YYYY-MM-DD format
// CRITICAL: Use local date, not UTC, to avoid timezone issues around midnight
export function getLocalDate(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

// Format date for display: "Today, Feb 4" or "Mon, Feb 3"
export function formatDisplayDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isTodayFns(date)) {
    return `Today, ${format(date, 'MMM d')}`;
  }
  return format(date, 'EEE, MMM d');
}

// Add days to a date string, return new date string
export function addDays(dateStr: string, days: number): string {
  const date = parseISO(dateStr);
  return format(addDaysFns(date, days), 'yyyy-MM-dd');
}

// Check if date string is today
export function isToday(dateStr: string): boolean {
  return isTodayFns(parseISO(dateStr));
}

// Check if date string is in the future
export function isFuture(dateStr: string): boolean {
  const date = startOfDay(parseISO(dateStr));
  const today = startOfDay(new Date());
  return date > today;
}
