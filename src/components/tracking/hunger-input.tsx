import { cn } from '@/lib/utils';

interface HungerInputProps {
  onSelect: (level: number) => void;
}

export function HungerInput({ onSelect }: HungerInputProps) {
  const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="font-medium">How hungry are you?</p>
        <p className="text-sm text-muted-foreground">Tap to log and save</p>
      </div>

      <div className="flex justify-between gap-1">
        {levels.map(level => (
          <button
            key={level}
            type="button"
            onClick={() => onSelect(level)}
            className={cn(
              'w-9 h-9 rounded-full text-sm font-medium',
              'touch-target transition-colors',
              'bg-muted hover:bg-primary hover:text-primary-foreground',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'
            )}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="flex justify-between text-xs text-muted-foreground px-1">
        <span>Starving</span>
        <span>Stuffed</span>
      </div>
    </div>
  );
}
