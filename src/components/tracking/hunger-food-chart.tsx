import { BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart';
import type { HungerFoodCorrelationBucket } from '@/lib/weekly-stats';

const chartConfig: ChartConfig = {
  fruitsVeggies: { label: 'Fruits & Veggies', color: '#16a34a' },
  carbsProtein: { label: 'Carbs & Protein', color: '#f59e0b' },
  treatsCheats: { label: 'Treats & Cheats', color: '#f97316' },
};

interface HungerFoodChartProps {
  data: HungerFoodCorrelationBucket[];
}

export function HungerFoodChart({ data }: HungerFoodChartProps) {
  if (data.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-muted-foreground mb-2">
        Food Logged by Hunger Level
      </h3>
      <ChartContainer config={chartConfig} className="h-[200px]">
        <BarChart data={data}>
          <XAxis
            dataKey="hungerBucket"
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <ChartTooltip />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
          />
          <Bar
            dataKey="fruitsVeggies"
            name="Fruits & Veggies"
            stackId="food"
            fill="var(--color-fruitsVeggies)"
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="carbsProtein"
            name="Carbs & Protein"
            stackId="food"
            fill="var(--color-carbsProtein)"
            radius={[0, 0, 0, 0]}
          />
          <Bar
            dataKey="treatsCheats"
            name="Treats & Cheats"
            stackId="food"
            fill="var(--color-treatsCheats)"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
