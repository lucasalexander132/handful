// Exponentially Weighted Moving Average (EWMA) for weight trend smoothing
// Prominently display moving averages — raw daily weights discourage users

export interface WeightDataPoint {
  date: string;
  weight: number;
}

export interface WeightChartPoint extends WeightDataPoint {
  trend: number;
}

/**
 * Calculate EWMA trend line from weight data points.
 *
 * @param data - Array of weight data points (date + weight)
 * @param alpha - Smoothing factor (0-1). Lower = smoother. Default 0.1
 * @returns Array of chart points with trend values
 *
 * Initialization: Uses average of first min(3, length) points to reduce
 * initial bias instead of using the first point directly.
 */
export function calculateEWMA(
  data: WeightDataPoint[],
  alpha: number = 0.1
): WeightChartPoint[] {
  if (data.length === 0) return [];

  // Sort by date ascending
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));

  // Initialize with average of first few points to reduce initial bias
  const initCount = Math.min(3, sorted.length);
  let smoothed =
    sorted.slice(0, initCount).reduce((sum, p) => sum + p.weight, 0) /
    initCount;

  return sorted.map((point) => {
    smoothed = alpha * point.weight + (1 - alpha) * smoothed;
    return {
      date: point.date,
      weight: point.weight,
      trend: Math.round(smoothed * 10) / 10,
    };
  });
}
