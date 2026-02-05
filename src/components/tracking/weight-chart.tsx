import { useMemo } from 'react';
import { LineChart, Line, CartesianGrid, XAxis, YAxis } from 'recharts';
import { format, parseISO } from 'date-fns';
import { calculateEWMA } from '@/lib/moving-average';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { useWeightHistory, useAllWeightLogs } from '@/hooks';
import { useWeightUnit } from '@/hooks';

const chartConfig = {
  trend: { label: 'Trend', color: 'hsl(var(--chart-trend))' },
  weight: { label: 'Weight', color: 'hsl(var(--chart-raw))' },
} satisfies ChartConfig;

interface WeightChartProps {
  days: number; // 0 means "all"
}

export function WeightChart({ days }: WeightChartProps) {
  const { unit } = useWeightUnit();

  // Use ranged query for specific ranges, all-data query for "All"
  const rangedData = useWeightHistory(days || 9999);
  const allData = useAllWeightLogs();
  const rawData = days === 0 ? allData : rangedData;

  const chartData = useMemo(() => {
    if (!rawData || rawData.length === 0) return [];
    return calculateEWMA(
      rawData.map((log) => ({ date: log.date, weight: log.weight }))
    );
  }, [rawData]);

  // Loading state
  if (rawData === undefined) {
    return (
      <div className="min-h-[200px] w-full animate-pulse rounded-lg bg-muted" />
    );
  }

  // Empty state: 0 points
  if (rawData.length === 0) {
    return (
      <div className="min-h-[200px] w-full flex items-center justify-center rounded-lg border border-border bg-card">
        <p className="text-sm text-muted-foreground text-center px-4">
          No weight data yet — log your first weight to see trends
        </p>
      </div>
    );
  }

  // Insufficient data: 1 point
  if (rawData.length === 1) {
    return (
      <div className="min-h-[200px] w-full flex items-center justify-center rounded-lg border border-border bg-card">
        <p className="text-sm text-muted-foreground text-center px-4">
          Log weight for at least 2 days to see trends
        </p>
      </div>
    );
  }

  const unitAbbr = unit === 'lbs' ? 'lbs' : 'kg';

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <LineChart data={chartData} accessibilityLayer>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickFormatter={(value: string) => format(parseISO(value), 'M/d')}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          tickMargin={8}
        />
        <YAxis
          domain={['dataMin - 2', 'dataMax + 2']}
          width={45}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          tickFormatter={(value: number) => `${value}`}
          label={{
            value: unitAbbr,
            position: 'insideTopLeft',
            offset: -5,
            style: { fontSize: 10, fill: 'hsl(var(--muted-foreground))' },
          }}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(label: string) => {
                try {
                  return format(parseISO(label), 'MMM d');
                } catch {
                  return label;
                }
              }}
            />
          }
        />
        {/* Raw data: faded dots, no connecting line */}
        <Line
          dataKey="weight"
          stroke="transparent"
          strokeWidth={0}
          dot={{ r: 3, fill: 'var(--color-weight)', strokeWidth: 0, opacity: 0.4 }}
          activeDot={{ r: 5, fill: 'var(--color-weight)' }}
          type="monotone"
          isAnimationActive={false}
        />
        {/* Trend line: bold EWMA, no dots */}
        <Line
          dataKey="trend"
          stroke="var(--color-trend)"
          strokeWidth={3}
          dot={false}
          activeDot={{ r: 5 }}
          type="monotone"
        />
      </LineChart>
    </ChartContainer>
  );
}
