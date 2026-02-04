import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDisplayDate } from '@/lib/date-utils';

interface DayNavigatorProps {
  date: string;
  onPrevious: () => void;
  onNext: () => void;
  canGoForward: boolean;
}

export function DayNavigator({ date, onPrevious, onNext, canGoForward }: DayNavigatorProps) {
  return (
    <div className="flex items-center justify-between py-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={onPrevious}
        className="touch-target"
      >
        <ChevronLeft className="h-5 w-5" />
        <span className="sr-only">Previous day</span>
      </Button>

      <span className="text-lg font-semibold">
        {formatDisplayDate(date)}
      </span>

      <Button
        variant="ghost"
        size="icon"
        onClick={onNext}
        disabled={!canGoForward}
        className="touch-target"
      >
        <ChevronRight className="h-5 w-5" />
        <span className="sr-only">Next day</span>
      </Button>
    </div>
  );
}
