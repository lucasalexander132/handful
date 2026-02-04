import Dexie, { type Table } from 'dexie';

// Food log entry - tracks each handful logged
export interface FoodLog {
  id?: number;
  date: string;              // YYYY-MM-DD format
  category: 'fruits-veggies' | 'carbs-protein' | 'treats-cheats';
  handfuls: number;          // Usually 1, but allow bulk logging
  timestamp: number;         // Unix timestamp for ordering
}

// Hunger log entry - tracks hunger level at a moment
export interface HungerLog {
  id?: number;
  date: string;              // YYYY-MM-DD format
  level: number;             // 1-10 scale
  timestamp: number;
}

// Weight log entry - daily weight tracking
export interface WeightLog {
  id?: number;
  date: string;              // YYYY-MM-DD format (unique per day)
  weight: number;            // In user's preferred unit
  timestamp: number;
}

export class HandfulDatabase extends Dexie {
  foodLogs!: Table<FoodLog>;
  hungerLogs!: Table<HungerLog>;
  weightLogs!: Table<WeightLog>;

  constructor() {
    super('handful-db');
    this.version(1).stores({
      foodLogs: '++id, date, category, timestamp',
      hungerLogs: '++id, date, timestamp',
      weightLogs: '++id, &date, timestamp'  // &date = unique index
    });
  }
}

export const db = new HandfulDatabase();
