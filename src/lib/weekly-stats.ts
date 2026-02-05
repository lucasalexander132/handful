import type { FoodLog, HungerLog, WeightLog } from '@/db/schema';

// Points per category (same scoring as operations.ts)
export function getHandfulPoints(category: FoodLog['category']): number {
  switch (category) {
    case 'fruits-veggies': return 0;
    case 'carbs-protein': return 1;
    case 'treats-cheats': return 2;
  }
}

export interface WeeklySummaryData {
  avgDailyHandfuls: number;
  avgHungerLevel: number;
  weightChange: number | null;
  streakLength: number;
  daysWithData: number;
  isComplete: boolean; // true if daysWithData >= 4
}

/**
 * Compute weekly summary from raw log data.
 * A week is "complete" (worth showing) if it has 4+ days with food data.
 */
export function computeWeeklySummary(
  foodLogs: FoodLog[],
  hungerLogs: HungerLog[],
  weightLogs: WeightLog[],
  streakLength: number
): WeeklySummaryData {
  // Count distinct dates with food logs
  const foodDates = new Set(foodLogs.map(l => l.date));
  const daysWithData = foodDates.size;

  // Average daily handful points
  const totalPoints = foodLogs.reduce(
    (sum, log) => sum + log.handfuls * getHandfulPoints(log.category),
    0
  );
  const avgDailyHandfuls = daysWithData > 0 ? totalPoints / daysWithData : 0;

  // Average hunger level
  const avgHungerLevel =
    hungerLogs.length > 0
      ? hungerLogs.reduce((sum, log) => sum + log.level, 0) / hungerLogs.length
      : 0;

  // Weight change: last minus first (sorted by date)
  let weightChange: number | null = null;
  if (weightLogs.length >= 2) {
    const sorted = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
    weightChange = sorted[sorted.length - 1].weight - sorted[0].weight;
  }

  return {
    avgDailyHandfuls,
    avgHungerLevel,
    weightChange,
    streakLength,
    daysWithData,
    isComplete: daysWithData >= 4,
  };
}

export interface FoodTypeBreakdown {
  fruitsVeggies: number;
  carbsProtein: number;
  treatsCheats: number;
}

/**
 * Compute average daily counts per food type.
 */
export function computeFoodTypeBreakdown(foodLogs: FoodLog[]): FoodTypeBreakdown {
  const dates = new Set(foodLogs.map(l => l.date));
  const daysWithData = dates.size;
  if (daysWithData === 0) {
    return { fruitsVeggies: 0, carbsProtein: 0, treatsCheats: 0 };
  }

  let fv = 0;
  let cp = 0;
  let tc = 0;

  for (const log of foodLogs) {
    switch (log.category) {
      case 'fruits-veggies': fv += log.handfuls; break;
      case 'carbs-protein': cp += log.handfuls; break;
      case 'treats-cheats': tc += log.handfuls; break;
    }
  }

  return {
    fruitsVeggies: fv / daysWithData,
    carbsProtein: cp / daysWithData,
    treatsCheats: tc / daysWithData,
  };
}

export interface HungerFoodCorrelationBucket {
  hungerBucket: string;
  fruitsVeggies: number;
  carbsProtein: number;
  treatsCheats: number;
}

/**
 * Bucket hunger into Low (1-3), Med (4-6), High (7-10).
 * For each bucket, count food entries logged within 30 minutes of a hunger entry in that bucket.
 * Returns empty array if insufficient correlation data.
 */
export function computeHungerFoodCorrelation(
  foodLogs: FoodLog[],
  hungerLogs: HungerLog[]
): HungerFoodCorrelationBucket[] {
  if (hungerLogs.length === 0 || foodLogs.length === 0) return [];

  const THIRTY_MINUTES = 30 * 60 * 1000;

  const buckets: Record<string, { fruitsVeggies: number; carbsProtein: number; treatsCheats: number }> = {
    'Low 1-3': { fruitsVeggies: 0, carbsProtein: 0, treatsCheats: 0 },
    'Med 4-6': { fruitsVeggies: 0, carbsProtein: 0, treatsCheats: 0 },
    'High 7-10': { fruitsVeggies: 0, carbsProtein: 0, treatsCheats: 0 },
  };

  function getBucketName(level: number): string {
    if (level <= 3) return 'Low 1-3';
    if (level <= 6) return 'Med 4-6';
    return 'High 7-10';
  }

  let totalMatches = 0;

  for (const hunger of hungerLogs) {
    const bucketName = getBucketName(hunger.level);
    const bucket = buckets[bucketName];

    for (const food of foodLogs) {
      const timeDiff = Math.abs(food.timestamp - hunger.timestamp);
      if (timeDiff <= THIRTY_MINUTES) {
        totalMatches++;
        switch (food.category) {
          case 'fruits-veggies': bucket.fruitsVeggies += food.handfuls; break;
          case 'carbs-protein': bucket.carbsProtein += food.handfuls; break;
          case 'treats-cheats': bucket.treatsCheats += food.handfuls; break;
        }
      }
    }
  }

  // Return empty if very few correlations found
  if (totalMatches < 3) return [];

  return Object.entries(buckets).map(([hungerBucket, counts]) => ({
    hungerBucket,
    ...counts,
  }));
}
