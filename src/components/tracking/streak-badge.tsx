import { Flame } from 'lucide-react';
import { useStreak } from '@/hooks';
import { cn } from '@/lib/utils';

interface StreakBadgeProps {
  className?: string;
}

export function StreakBadge({ className }: StreakBadgeProps) {
  const streak = useStreak();

  // Still loading
  if (streak === undefined) {
    return null;
  }

  // No streak yet
  if (streak.current === 0) {
    return (
      <div className={cn("flex items-center gap-1 text-muted-foreground", className)}>
        <Flame className="h-4 w-4" />
        <span className="text-sm font-medium">0</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-1",
        streak.isActiveToday ? "text-secondary" : "text-muted-foreground",
        className
      )}
    >
      <Flame className={cn("h-4 w-4", streak.isActiveToday && "fill-secondary")} />
      <span className="text-sm font-medium">{streak.current}</span>
    </div>
  );
}
