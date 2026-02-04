import { Home, Plus, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

type Tab = 'today' | 'history';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  onAddPress: () => void;
}

export function BottomNav({ activeTab, onTabChange, onAddPress }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-16">
        {/* Today Tab */}
        <button
          onClick={() => onTabChange('today')}
          className={cn(
            'flex flex-col items-center justify-center flex-1 h-full touch-target transition-colors',
            activeTab === 'today'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
          aria-label="Today"
        >
          <Home className="h-6 w-6" />
          <span className="text-xs mt-1">Today</span>
        </button>

        {/* Add Button (Center, Prominent) */}
        <button
          onClick={onAddPress}
          className="flex flex-col items-center justify-center flex-1 h-full touch-target"
          aria-label="Add Handful"
        >
          <div className="bg-primary text-primary-foreground rounded-full p-3 -mt-2 shadow-lg">
            <Plus className="h-6 w-6" />
          </div>
          <span className="text-xs mt-1 text-primary font-medium">Add</span>
        </button>

        {/* History Tab */}
        <button
          onClick={() => onTabChange('history')}
          className={cn(
            'flex flex-col items-center justify-center flex-1 h-full touch-target transition-colors',
            activeTab === 'history'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
          aria-label="History"
        >
          <Calendar className="h-6 w-6" />
          <span className="text-xs mt-1">History</span>
        </button>
      </div>
    </nav>
  );
}
