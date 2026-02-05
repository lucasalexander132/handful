import { useLiveQuery } from 'dexie-react-hooks';
import { startOfWeek, endOfWeek, format } from 'date-fns';
import { db } from '@/db/schema';
import { computeWeeklySummary, type WeeklySummaryData } from '@/lib/weekly-stats';

/**
 * Reactive hook for the current week's summary stats.
 * Week starts on Monday. Accepts streak length from caller
 * (since hooks can't call hooks inside useLiveQuery).
 */
export function useWeeklySummary(streakLength: number): WeeklySummaryData | undefined {
  const now = new Date();
  const weekStart = format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');
  const weekEnd = format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd');

  return useLiveQuery(async () => {
    const [foodLogs, hungerLogs, weightLogs] = await Promise.all([
      db.foodLogs.where('date').between(weekStart, weekEnd, true, true).toArray(),
      db.hungerLogs.where('date').between(weekStart, weekEnd, true, true).toArray(),
      db.weightLogs.where('date').between(weekStart, weekEnd, true, true).toArray(),
    ]);

    return computeWeeklySummary(foodLogs, hungerLogs, weightLogs, streakLength);
  }, [weekStart, weekEnd, streakLength]);
}
