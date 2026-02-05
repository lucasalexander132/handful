import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DayNavigator } from './day-navigator';
import { FoodLogItem } from './food-log-item';
import { HungerLogItem } from './hunger-log-item';
import { WeightChart } from './weight-chart';
import { WeightRangeSelector } from './weight-range-selector';
import { FluctuationMessage } from './fluctuation-message';
import { WeeklySummary } from './weekly-summary';
import {
  useDateNavigation,
  useFoodLogsByDate,
  useHungerLogsByDate,
  useTodayWeight,
  useWeightHistory,
  useWeightUnit,
  useStreak,
  useWeeklySummary,
  usePatternInsights,
} from '@/hooks';
import { isToday } from '@/lib/date-utils';

export function HistoryScreen() {
  const {
    selectedDate,
    setSelectedDate,
  } = useDateNavigation();

  const [chartRange, setChartRange] = useState(30); // Default 30 days

  const foodLogs = useFoodLogsByDate(selectedDate);
  const hungerLogs = useHungerLogsByDate(selectedDate);
  const todayWeightLog = useTodayWeight();
  const recentWeights = useWeightHistory(2);
  const { unit } = useWeightUnit();

  // Weekly summary & pattern insights
  const streak = useStreak();
  const weeklySummary = useWeeklySummary(streak?.current ?? 0);
  const patternInsights = usePatternInsights();

  const isLoading = foodLogs === undefined || hungerLogs === undefined;
  const canDelete = isToday(selectedDate);  // Only delete today's entries

  // Derive yesterday's weight from last 2 days of history
  const todayWeight = todayWeightLog?.weight ?? null;
  const yesterdayWeight = recentWeights
    ? recentWeights.find((w) => w.date !== todayWeightLog?.date)?.weight ?? null
    : null;

  // Combine and sort all logs by timestamp
  const allLogs = [
    ...(foodLogs?.map(log => ({ type: 'food' as const, log, timestamp: log.timestamp })) ?? []),
    ...(hungerLogs?.map(log => ({ type: 'hunger' as const, log, timestamp: log.timestamp })) ?? []),
  ].sort((a, b) => b.timestamp - a.timestamp);  // Most recent first

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Header */}
      <header className="p-4 border-b border-border">
        <h1 className="text-xl font-bold text-primary mb-2">History</h1>
        <DayNavigator
          date={selectedDate}
          onDateChange={setSelectedDate}
        />
      </header>

      {/* Main content */}
      <main className="flex-1 p-4 pb-20 overflow-y-auto">
        {/* Weekly summary — shown when current week has 4+ days of data */}
        {weeklySummary && weeklySummary.isComplete && (
          <WeeklySummary summary={weeklySummary} insights={patternInsights} />
        )}

        {/* Weight chart section — always visible regardless of selected date */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold">Weight Trend</h2>
            <WeightRangeSelector
              selectedRange={chartRange}
              onRangeChange={setChartRange}
            />
          </div>
          <WeightChart days={chartRange} />
          {todayWeight !== null && (
            <FluctuationMessage
              todayWeight={todayWeight}
              yesterdayWeight={yesterdayWeight}
              unit={unit}
            />
          )}
        </div>

        {/* Log entries section — filtered by selected date */}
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
