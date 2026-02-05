import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotifications } from '@/hooks';
import { cn } from '@/lib/utils';

/**
 * Notification settings card with on/off toggle and time pickers.
 * Shows graceful fallback message on web/browser.
 */
export function NotificationSettings() {
  const {
    enabled,
    morningTime,
    eveningTime,
    isNative,
    isLoaded,
    setEnabled,
    setMorningTime,
    setEveningTime,
  } = useNotifications();

  // Format time as HH:MM for the native time input
  const formatTime = (hour: number, minute: number) =>
    `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  // Parse HH:MM string from time input
  const parseTime = (value: string) => {
    const [h, m] = value.split(':').map(Number);
    return { hour: h, minute: m };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Reminders</CardTitle>
        <CardDescription>Get daily nudges to log</CardDescription>
      </CardHeader>
      <CardContent>
        {!isNative ? (
          <p className="text-sm text-muted-foreground">
            Push notifications are available when installed as a mobile app.
          </p>
        ) : isLoaded ? (
          <div className="space-y-4">
            {/* On/Off segmented toggle */}
            <div className="flex rounded-lg border border-border overflow-hidden">
              <button
                onClick={() => setEnabled(true)}
                className={cn(
                  'flex-1 min-h-[44px] text-sm font-semibold transition-colors',
                  enabled
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                On
              </button>
              <button
                onClick={() => setEnabled(false)}
                className={cn(
                  'flex-1 min-h-[44px] text-sm font-semibold transition-colors',
                  !enabled
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                Off
              </button>
            </div>

            {/* Time pickers — visible when enabled */}
            {enabled && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Morning (weight)
                  </label>
                  <input
                    type="time"
                    value={formatTime(morningTime.hour, morningTime.minute)}
                    onChange={(e) => {
                      const { hour, minute } = parseTime(e.target.value);
                      setMorningTime(hour, minute);
                    }}
                    className="w-full min-h-[44px] border border-border rounded-lg px-3 bg-background text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">
                    Evening (food)
                  </label>
                  <input
                    type="time"
                    value={formatTime(eveningTime.hour, eveningTime.minute)}
                    onChange={(e) => {
                      const { hour, minute } = parseTime(e.target.value);
                      setEveningTime(hour, minute);
                    }}
                    className="w-full min-h-[44px] border border-border rounded-lg px-3 bg-background text-foreground"
                  />
                </div>
              </div>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
