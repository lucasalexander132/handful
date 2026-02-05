// Weight utility functions: unit conversion, fluctuation detection, education messages

export const FLUCTUATION_THRESHOLD_LBS = 2.0;
export const FLUCTUATION_THRESHOLD_KG = 0.9;

const LBS_PER_KG = 2.20462;

/**
 * Detect if weight change between two days exceeds the normal fluctuation threshold.
 *
 * @param todayWeight - Today's weight reading
 * @param yesterdayWeight - Yesterday's weight reading (null if no data)
 * @param unit - Weight unit ('lbs' or 'kg')
 * @returns true if the absolute delta meets or exceeds the threshold
 */
export function detectFluctuation(
  todayWeight: number,
  yesterdayWeight: number | null,
  unit: 'lbs' | 'kg'
): boolean {
  if (yesterdayWeight === null) return false;

  const delta = Math.abs(todayWeight - yesterdayWeight);
  const threshold =
    unit === 'lbs' ? FLUCTUATION_THRESHOLD_LBS : FLUCTUATION_THRESHOLD_KG;

  return delta >= threshold;
}

/**
 * Convert weight between lbs and kg.
 *
 * @param weight - The weight value to convert
 * @param from - Source unit
 * @param to - Target unit
 * @returns Converted weight rounded to 1 decimal place
 */
export function convertWeight(
  weight: number,
  from: 'lbs' | 'kg',
  to: 'lbs' | 'kg'
): number {
  if (from === to) return Math.round(weight * 10) / 10;

  const converted = from === 'kg' ? weight * LBS_PER_KG : weight / LBS_PER_KG;
  return Math.round(converted * 10) / 10;
}

/**
 * Casual, reassuring messages about daily weight fluctuations.
 * Shown when a significant day-to-day change is detected.
 */
export const fluctuationMessages: string[] = [
  'Totally normal — water, salt, and timing cause daily swings.',
  'Bodies fluctuate! Look at your trend line for the real picture.',
  'One day doesn\'t tell the story. Your moving average is what matters.',
  'Weight shifts day to day — that\'s just how bodies work. No stress.',
];
