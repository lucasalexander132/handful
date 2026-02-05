import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/schema';
import {
  computeFoodTypeBreakdown,
  computeHungerFoodCorrelation,
  type FoodTypeBreakdown,
  type HungerFoodCorrelationBucket,
} from '@/lib/weekly-stats';

export interface PatternInsights {
  foodBreakdown: FoodTypeBreakdown;
  hungerCorrelation: HungerFoodCorrelationBucket[];
}

/**
 * Reactive hook for food type breakdown and hunger-food correlation.
 * Returns null if fewer than 14 distinct dates with data (< 2 weeks).
 */
export function usePatternInsights(): PatternInsights | null | undefined {
  return useLiveQuery(async () => {
    const [foodLogs, hungerLogs] = await Promise.all([
      db.foodLogs.toArray(),
      db.hungerLogs.toArray(),
    ]);

    // Count distinct dates with food data
    const distinctDates = new Set(foodLogs.map(l => l.date));
    if (distinctDates.size < 14) return null;

    const foodBreakdown = computeFoodTypeBreakdown(foodLogs);
    const hungerCorrelation = computeHungerFoodCorrelation(foodLogs, hungerLogs);

    return { foodBreakdown, hungerCorrelation };
  });
}
