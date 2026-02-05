import { ChevronDown } from 'lucide-react';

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
  const selectedLabel = ranges.find((r) => r.days === selectedRange)?.label ?? '30d';

  return (
    <div className="relative">
      <select
        value={selectedRange}
        onChange={(e) => onRangeChange(Number(e.target.value))}
        className="appearance-none min-h-[44px] pl-3 pr-8 py-1.5 text-sm font-medium
                   rounded-lg bg-muted text-foreground border-none cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-primary/50"
      >
        {ranges.map(({ label, days }) => (
          <option key={days} value={days}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
    </div>
  );
}
