import { cn } from '@/lib/utils';

interface WeightRangeSelectorProps {
  selectedRange: number;
  onRangeChange: (days: number) => void;
}

const ranges = [
  { label: '7d', days: 7 },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
  { label: 'All', days: 0 },
];

export function WeightRangeSelector({
  selectedRange,
  onRangeChange,
}: WeightRangeSelectorProps) {
  return (
    <div className="inline-flex rounded-lg bg-muted p-1">
      {ranges.map(({ label, days }) => (
        <button
          key={days}
          type="button"
          onClick={() => onRangeChange(days)}
          className={cn(
            'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
            'min-h-[44px] min-w-[44px]',
            selectedRange === days
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
