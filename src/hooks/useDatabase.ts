import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/db/schema';
import { getToday } from '@/db/operations';

// Hook for today's food logs with live updates
export function useTodayFoodLogs() {
  const today = getToday();
  return useLiveQuery(
    () => db.foodLogs.where('date').equals(today).toArray(),
    [today]
  );
}

// Hook for today's hunger logs with live updates
export function useTodayHungerLogs() {
  const today = getToday();
  return useLiveQuery(
    () => db.hungerLogs.where('date').equals(today).toArray(),
    [today]
  );
}

// Hook for today's weight
export function useTodayWeight() {
  const today = getToday();
  return useLiveQuery(
    () => db.weightLogs.where('date').equals(today).first(),
    [today]
  );
}

// Hook for weight history
export function useWeightHistory(days: number = 30) {
  return useLiveQuery(async () => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffDate = cutoff.toISOString().split('T')[0];
    return db.weightLogs.where('date').above(cutoffDate).sortBy('date');
  }, [days]);
}

// Hook for today's handful total (calculated)
export function useTodayHandfulTotal() {
  const logs = useTodayFoodLogs();
  if (logs === undefined) return undefined;

  return logs.reduce((sum, log) => {
    const points = log.category === 'fruits-veggies' ? 0 :
                   log.category === 'carbs-protein' ? 1 : 2;
    return sum + (log.handfuls * points);
  }, 0);
}

// Hook for food logs on a specific date
export function useFoodLogsByDate(date: string) {
  return useLiveQuery(
    () => db.foodLogs.where('date').equals(date).toArray(),
    [date]
  );
}

// Hook for hunger logs on a specific date
export function useHungerLogsByDate(date: string) {
  return useLiveQuery(
    () => db.hungerLogs.where('date').equals(date).toArray(),
    [date]
  );
}

// Hook for handful total on a specific date
export function useHandfulTotalByDate(date: string) {
  const logs = useFoodLogsByDate(date);
  if (logs === undefined) return undefined;

  return logs.reduce((sum, log) => {
    const points = log.category === 'fruits-veggies' ? 0 :
                   log.category === 'carbs-protein' ? 1 : 2;
    return sum + (log.handfuls * points);
  }, 0);
}

// Hook for all weight logs (for "All" time range in charts)
export function useAllWeightLogs() {
  return useLiveQuery(
    () => db.weightLogs.orderBy('date').toArray()
  );
}
