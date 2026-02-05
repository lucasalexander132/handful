import { db, type FoodLog, type HungerLog, type WeightLog } from './schema';

// Date helper - get today in YYYY-MM-DD format
export function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

// Food log operations
export async function addFoodLog(
  category: FoodLog['category'],
  handfuls: number = 1,
  date?: string
): Promise<number> {
  return db.foodLogs.add({
    date: date ?? getToday(),
    category,
    handfuls,
    timestamp: Date.now()
  });
}

export async function getTodayFoodLogs(): Promise<FoodLog[]> {
  return db.foodLogs.where('date').equals(getToday()).toArray();
}

export async function getFoodLogsByDate(date: string): Promise<FoodLog[]> {
  return db.foodLogs.where('date').equals(date).toArray();
}

export async function deleteFoodLog(id: number): Promise<void> {
  return db.foodLogs.delete(id);
}

// Hunger log operations
export async function addHungerLog(level: number, date?: string): Promise<number> {
  return db.hungerLogs.add({
    date: date ?? getToday(),
    level,
    timestamp: Date.now()
  });
}

export async function getTodayHungerLogs(): Promise<HungerLog[]> {
  return db.hungerLogs.where('date').equals(getToday()).toArray();
}

// Weight log operations
export async function addWeightLog(
  weight: number,
  unit: string = 'lbs'
): Promise<number> {
  const date = getToday();
  // Upsert - replace if exists for today
  const existing = await db.weightLogs.where('date').equals(date).first();
  if (existing) {
    await db.weightLogs.update(existing.id!, { weight, unit, timestamp: Date.now() });
    return existing.id!;
  }
  return db.weightLogs.add({ date, weight, unit, timestamp: Date.now() });
}

export async function getWeightHistory(days: number = 30): Promise<WeightLog[]> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffDate = cutoff.toISOString().split('T')[0];
  return db.weightLogs.where('date').above(cutoffDate).sortBy('date');
}

// Calculate today's handful total
export async function getTodayHandfulTotal(): Promise<number> {
  const logs = await getTodayFoodLogs();
  return logs.reduce((sum, log) => {
    // Apply points: fruits-veggies=0, carbs-protein=1, treats-cheats=2
    const points = log.category === 'fruits-veggies' ? 0 :
                   log.category === 'carbs-protein' ? 1 : 2;
    return sum + (log.handfuls * points);
  }, 0);
}

// Delete hunger log by ID
export async function deleteHungerLog(id: number): Promise<void> {
  return db.hungerLogs.delete(id);
}

// Date-range query helpers
export async function getFoodLogsByDateRange(startDate: string, endDate: string): Promise<FoodLog[]> {
  return db.foodLogs.where('date').between(startDate, endDate, true, true).toArray();
}

export async function getHungerLogsByDateRange(startDate: string, endDate: string): Promise<HungerLog[]> {
  return db.hungerLogs.where('date').between(startDate, endDate, true, true).toArray();
}

export async function getWeightLogsByDateRange(startDate: string, endDate: string): Promise<WeightLog[]> {
  return db.weightLogs.where('date').between(startDate, endDate, true, true).toArray();
}

// Format timestamp for display (e.g., "2:34 PM")
export function formatLogTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}
