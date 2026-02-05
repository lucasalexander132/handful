import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWeightUnit } from '@/hooks';
import type { WeeklySummaryData } from '@/lib/weekly-stats';
import type { PatternInsights } from '@/hooks/usePatternInsights';
import { HungerFoodChart } from './hunger-food-chart';

interface WeeklySummaryProps {
  summary: WeeklySummaryData;
  insights?: PatternInsights | null;
}

export function WeeklySummary({ summary, insights }: WeeklySummaryProps) {
  const { unit } = useWeightUnit();

  // Don't render if fewer than 4 days of data
  if (!summary.isComplete) return null;

  const weightChangeText =
    summary.weightChange !== null
      ? `${summary.weightChange >= 0 ? '+' : ''}${summary.weightChange.toFixed(1)} ${unit}`
      : '\u2014';

  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">This Week</CardTitle>
      </CardHeader>
      <CardContent>
        {/* 2x2 stats grid */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StatBox
            value={summary.avgDailyHandfuls.toFixed(1)}
            label="Avg Daily Handfuls"
          />
          <StatBox
            value={summary.avgHungerLevel.toFixed(1)}
            label="Avg Hunger"
          />
          <StatBox
            value={weightChangeText}
            label="Weight Change"
          />
          <StatBox
            value={`${summary.streakLength}`}
            label="day streak"
            prefix={"\uD83D\uDD25"}
          />
        </div>

        {/* Food type breakdown + correlation chart (only with 2+ weeks data) */}
        {insights && (
          <div className="mt-4 space-y-4">
            <FoodTypeBreakdownBars breakdown={insights.foodBreakdown} />
            {insights.hungerCorrelation.length > 0 && (
              <HungerFoodChart data={insights.hungerCorrelation} />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// --- Internal components ---

function StatBox({
  value,
  label,
  prefix,
}: {
  value: string;
  label: string;
  prefix?: string;
}) {
  return (
    <div className="text-center rounded-lg bg-muted/50 p-3">
      <div className="text-2xl font-bold text-foreground">
        {prefix && <span className="mr-1">{prefix}</span>}
        {value}
      </div>
      <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

function FoodTypeBreakdownBars({
  breakdown,
}: {
  breakdown: PatternInsights['foodBreakdown'];
}) {
  const total = breakdown.fruitsVeggies + breakdown.carbsProtein + breakdown.treatsCheats;
  if (total === 0) return null;

  const items = [
    { label: 'Fruits & Veggies', value: breakdown.fruitsVeggies, color: 'bg-green-600' },
    { label: 'Carbs & Protein', value: breakdown.carbsProtein, color: 'bg-amber-500' },
    { label: 'Treats & Cheats', value: breakdown.treatsCheats, color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">Daily Avg by Type</h3>
      {items.map((item) => {
        const pct = (item.value / total) * 100;
        return (
          <div key={item.label} className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground w-28 shrink-0 truncate">
              {item.label}
            </span>
            <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${item.color}`}
                style={{ width: `${Math.max(pct, 2)}%` }}
              />
            </div>
            <span className="text-xs font-medium w-8 text-right">
              {item.value.toFixed(1)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
