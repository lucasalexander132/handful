import { Card, CardContent } from '@/components/ui/card';
import { DayNavigator } from './day-navigator';
import { useHandfulTotalByDate } from '@/hooks';

interface TodayDashboardProps {
  date: string;
  onDateChange: (date: string) => void;
}

function getZoneLabel(total: number): string {
  if (total < 6) return 'Under 6 - Weight Loss';
  if (total <= 8) return '6-8 - Maintenance';
  return '8+ - Weight Gain';
}

export function TodayDashboard({
  date,
  onDateChange,
}: TodayDashboardProps) {
  const total = useHandfulTotalByDate(date);
  const isLoading = total === undefined;

  return (
    <div className="space-y-4">
      {/* Date Navigator */}
      <DayNavigator
        date={date}
        onDateChange={onDateChange}
      />

      {/* Hero Total Card */}
      <Card>
        <CardContent className="pt-8 pb-6">
          <div className="text-center">
            {isLoading ? (
              <div className="animate-pulse">
                <div className="h-16 w-16 bg-muted rounded mx-auto mb-2" />
                <div className="h-4 w-20 bg-muted rounded mx-auto" />
              </div>
            ) : (
              <>
                <div className="text-7xl font-bold text-primary mb-2">
                  {total}
                </div>
                <p className="text-lg text-muted-foreground">
                  handful{total !== 1 ? 's' : ''}
                </p>
                <p className="text-sm mt-3 text-muted-foreground">
                  {getZoneLabel(total ?? 0)}
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Empty state hint when 0 */}
      {!isLoading && total === 0 && (
        <p className="text-center text-sm text-muted-foreground">
          Tap + to log your first handful
        </p>
      )}
    </div>
  );
}
