import { useState } from 'react';
import { Slider } from '@/components/ui/slider';

interface HungerInputProps {
  onSelect: (level: number) => void;
}

export function HungerInput({ onSelect }: HungerInputProps) {
  const [value, setValue] = useState(5);

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-medium">Are you Hungry?</p>
        <p className="text-sm text-muted-foreground">Slide to select</p>
      </div>

      <div className="px-2 space-y-3">
        <div className="flex justify-center">
          <span className="text-3xl font-bold tabular-nums">{value}</span>
        </div>

        <Slider
          value={[value]}
          onValueChange={([v]) => setValue(v)}
          min={1}
          max={10}
          step={1}
          className="w-full"
        />

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>1 - Not hungry</span>
          <span>10 - Starving</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onSelect(value)}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
      >
        Next
      </button>
    </div>
  );
}
