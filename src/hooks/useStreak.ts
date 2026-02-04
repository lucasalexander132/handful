import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/schema';
import { calculateStreak, type StreakResult } from '@/lib/streak';

/**
 * Hook for current streak.
 * Streak criteria: weight logged AND 3+ handfuls on that day.
 * Grace period: 1 day (miss one day keeps streak, miss 2+ breaks it).
 */
export function useStreak(): StreakResult | undefined {
  return useLiveQuery(async () => {
    // Get all dates where weight was logged
    const weightLogs = await db.weightLogs.toArray();
    const weightDates = new Set(weightLogs.map(w => w.date));

    // Get handful counts per date
    const foodLogs = await db.foodLogs.toArray();
    const handfulsPerDate: Record<string, number> = {};

    for (const log of foodLogs) {
      handfulsPerDate[log.date] = (handfulsPerDate[log.date] || 0) + log.handfuls;
    }

    // Find dates meeting streak criteria: weight logged AND 3+ handfuls
    const streakDates = Object.entries(handfulsPerDate)
      .filter(([date, count]) => weightDates.has(date) && count >= 3)
      .map(([date]) => date);

    return calculateStreak(streakDates, 1);  // 1-day grace period
  });
}
