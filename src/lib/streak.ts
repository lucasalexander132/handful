export interface StreakResult {
  current: number;          // Current streak count
  isActiveToday: boolean;   // Did user complete streak requirements today?
  lastActiveDate: string | null;  // Most recent date meeting criteria
}

/**
 * Calculate streak from array of dates that meet streak criteria.
 *
 * @param activeDates - Array of YYYY-MM-DD strings where streak criteria was met, sorted descending
 * @param graceDays - Number of days user can skip without breaking streak (default 1)
 * @param today - Current date in YYYY-MM-DD (for testing, defaults to now)
 */
export function calculateStreak(
  activeDates: string[],
  graceDays: number = 1,
  today?: string
): StreakResult {
  if (activeDates.length === 0) {
    return { current: 0, isActiveToday: false, lastActiveDate: null };
  }

  // Sort descending (most recent first) to ensure correct order
  const sortedDates = [...activeDates].sort().reverse();
  const lastDate = sortedDates[0];

  // Calculate today if not provided
  const todayStr = today ?? new Date().toISOString().split('T')[0];

  // Calculate days since last active
  const daysSinceLast = dateDiffInDays(todayStr, lastDate);

  // If too many days have passed, streak is broken
  if (daysSinceLast > graceDays) {
    return { current: 0, isActiveToday: false, lastActiveDate: lastDate };
  }

  // Count consecutive days, allowing grace gaps
  let streak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const currentDate = sortedDates[i - 1];
    const previousDate = sortedDates[i];
    const gap = dateDiffInDays(currentDate, previousDate);

    // Gap must be <= graceDays + 1 (1 day = consecutive, 2 days = 1 day skipped)
    if (gap <= graceDays + 1) {
      streak++;
    } else {
      break;  // Gap too large, streak ends
    }
  }

  return {
    current: streak,
    isActiveToday: daysSinceLast === 0,
    lastActiveDate: lastDate
  };
}

/**
 * Calculate difference in days between two YYYY-MM-DD date strings.
 * Returns positive number if date1 is after date2.
 */
function dateDiffInDays(date1: string, date2: string): number {
  const d1 = new Date(date1 + 'T00:00:00');
  const d2 = new Date(date2 + 'T00:00:00');
  const diffTime = d1.getTime() - d2.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}
