import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTodayFoodLogs, useTodayHandfulTotal } from '@/hooks';

interface MainScreenProps {
  onOpenSettings: () => void;
}

export function MainScreen({ onOpenSettings }: MainScreenProps) {
  const foodLogs = useTodayFoodLogs();
  const total = useTodayHandfulTotal();

  const isLoading = foodLogs === undefined;
  const isEmpty = foodLogs?.length === 0;

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-border">
        <h1 className="text-xl font-bold text-primary">Handful</h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenSettings}
          className="touch-target"
        >
          <Settings className="h-5 w-5" />
          <span className="sr-only">Settings</span>
        </Button>
      </header>

      {/* Main content */}
      <main className="flex-1 p-4">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading...</div>
          </div>
        ) : isEmpty ? (
          /* Empty state */
          <Card className="mt-8">
            <CardContent className="pt-6 text-center">
              <div className="text-6xl mb-4">🥗</div>
              <h2 className="text-xl font-semibold mb-2">
                Ready to start tracking?
              </h2>
              <p className="text-muted-foreground mb-6">
                Log your first handful to begin building awareness of what you eat.
              </p>
              <p className="text-sm text-muted-foreground">
                Quick reminder: Fruits & Veggies = 0, Carbs & Protein = 1, Treats & Cheats = 2
              </p>
            </CardContent>
          </Card>
        ) : (
          /* Has logs - show today's summary */
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-5xl font-bold text-primary mb-2">
                    {total}
                  </div>
                  <p className="text-muted-foreground">
                    handfuls today
                  </p>
                  <p className="text-sm mt-2 text-muted-foreground">
                    {total !== undefined && total < 6 && "Under 6 = losing zone"}
                    {total !== undefined && total >= 6 && total <= 8 && "6-8 = maintaining zone"}
                    {total !== undefined && total > 8 && total <= 10 && "8-10 = maintaining zone"}
                    {total !== undefined && total > 10 && "Over 10 = gaining zone"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-3">Today's logs</h3>
                <div className="space-y-2">
                  {foodLogs?.map((log) => (
                    <div
                      key={log.id}
                      className="flex justify-between items-center py-2 border-b border-border last:border-0"
                    >
                      <span className="capitalize">
                        {log.category.replace('-', ' & ')}
                      </span>
                      <span className="text-muted-foreground">
                        {log.handfuls} handful{log.handfuls > 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* Placeholder for quick-add buttons (Phase 2) */}
      <footer className="p-4 border-t border-border">
        <p className="text-center text-sm text-muted-foreground">
          Quick-add buttons coming in Phase 2
        </p>
      </footer>
    </div>
  );
}
