import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DayNavigator } from './day-navigator';
import { FoodLogItem } from './food-log-item';
import { HungerLogItem } from './hunger-log-item';
import { useDateNavigation, useFoodLogsByDate, useHungerLogsByDate } from '@/hooks';
import { isToday } from '@/lib/date-utils';

export function HistoryScreen() {
  const {
    selectedDate,
    goToPreviousDay,
    goToNextDay,
    canGoForward,
  } = useDateNavigation();

  const foodLogs = useFoodLogsByDate(selectedDate);
  const hungerLogs = useHungerLogsByDate(selectedDate);

  const isLoading = foodLogs === undefined || hungerLogs === undefined;
  const canDelete = isToday(selectedDate);  // Only delete today's entries

  // Combine and sort all logs by timestamp
  const allLogs = [
    ...(foodLogs?.map(log => ({ type: 'food' as const, log, timestamp: log.timestamp })) ?? []),
    ...(hungerLogs?.map(log => ({ type: 'hunger' as const, log, timestamp: log.timestamp })) ?? []),
  ].sort((a, b) => b.timestamp - a.timestamp);  // Most recent first

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-primary mb-2">History</h1>
        <DayNavigator
          date={selectedDate}
          onPrevious={goToPreviousDay}
          onNext={goToNextDay}
          canGoForward={canGoForward}
        />
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 overflow-y-auto">
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-muted rounded" />
            ))}
          </div>
        ) : allLogs.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                No entries for this day
              </p>
              {isToday(selectedDate) && (
                <p className="text-sm text-muted-foreground mt-2">
                  Tap + to log a handful
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {allLogs.length} {allLogs.length === 1 ? 'entry' : 'entries'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {allLogs.map((item, index) =>
                item.type === 'food' ? (
                  <FoodLogItem
                    key={`food-${item.log.id ?? index}`}
                    log={item.log}
                    canDelete={canDelete}
                  />
                ) : (
                  <HungerLogItem
                    key={`hunger-${item.log.id ?? index}`}
                    log={item.log}
                    canDelete={canDelete}
                  />
                )
              )}
            </CardContent>
          </Card>
        )}

        {!canDelete && allLogs.length > 0 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            You can only edit today's entries
          </p>
        )}
      </main>
    </div>
  );
}
