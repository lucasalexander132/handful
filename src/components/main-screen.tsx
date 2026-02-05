import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TodayDashboard, StreakBadge } from '@/components/tracking';

interface MainScreenProps {
  onOpenSettings: () => void;
  dateNav: {
    selectedDate: string;
    setSelectedDate: (date: string) => void;
  };
}

export function MainScreen({ onOpenSettings, dateNav }: MainScreenProps) {
  return (
    <div className="flex-1 flex flex-col min-h-0">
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
      <main className="flex-1 p-4 pb-20 overflow-y-auto">
        <TodayDashboard
          date={dateNav.selectedDate}
          onDateChange={dateNav.setSelectedDate}
        />
      </main>
    </div>
  );
}
