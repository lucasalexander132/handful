import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TodayDashboard, StreakBadge } from '@/components/tracking';
import { useDateNavigation } from '@/hooks';

interface MainScreenProps {
  onOpenSettings: () => void;
}

export function MainScreen({ onOpenSettings }: MainScreenProps) {
  const {
    selectedDate,
    goToPreviousDay,
    goToNextDay,
    canGoForward,
  } = useDateNavigation();

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-xl font-bold text-primary">Handful</h1>
        <div className="flex items-center gap-3">
          <StreakBadge />
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenSettings}
            className="touch-target"
          >
            <Settings className="h-5 w-5" />
            <span className="sr-only">Settings</span>
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-4">
        <TodayDashboard
          date={selectedDate}
          onPreviousDay={goToPreviousDay}
          onNextDay={goToNextDay}
          canGoForward={canGoForward}
        />
      </main>
    </div>
  );
}
