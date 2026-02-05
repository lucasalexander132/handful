import * as React from 'react';
import { ResponsiveContainer, Tooltip, type TooltipProps } from 'recharts';
import { cn } from '@/lib/utils';

// Chart configuration type — maps data keys to labels and colors
export type ChartConfig = Record<
  string,
  {
    label: string;
    color: string;
  }
>;

// ChartContainer — wraps Recharts in a responsive container with CSS variable injection
interface ChartContainerProps {
  config: ChartConfig;
  className?: string;
  children: React.ReactNode;
}

export function ChartContainer({
  config,
  className,
  children,
}: ChartContainerProps) {
  // Build CSS variables from config (e.g., --color-trend, --color-weight)
  const cssVars = Object.entries(config).reduce<Record<string, string>>(
    (vars, [key, value]) => {
      vars[`--color-${key}`] = value.color;
      return vars;
    },
    {}
  );

  return (
    <div
      className={cn('min-h-[200px] w-full', className)}
      style={cssVars}
    >
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
}

// ChartTooltip — Re-export of Recharts Tooltip with sensible defaults
export function ChartTooltip(
  props: TooltipProps<number, string>
) {
  return (
    <Tooltip
      cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1 }}
      content={<ChartTooltipContent />}
      {...props}
    />
  );
}

// ChartTooltipContent — Custom tooltip renderer styled with earthy theme
interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

interface ChartTooltipContentProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  labelFormatter?: (label: string) => string;
}

export function ChartTooltipContent({
  active,
  payload,
  label,
  labelFormatter,
}: ChartTooltipContentProps) {
  if (!active || !payload?.length) return null;

  const formattedLabel = labelFormatter ? labelFormatter(label ?? '') : label;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-md">
      {formattedLabel && (
        <p className="mb-1 text-xs font-medium text-card-foreground">
          {formattedLabel}
        </p>
      )}
      <div className="space-y-0.5">
        {payload.map((item, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-muted-foreground">{item.name}:</span>
            <span className="font-medium text-card-foreground">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
