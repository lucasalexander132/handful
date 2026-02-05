import { useState, useEffect, useMemo } from 'react';
import { Info, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { detectFluctuation, fluctuationMessages } from '@/lib/weight-utils';
import { getItem, setItem, StorageKeys } from '@/lib/storage';
import { getLocalDate } from '@/lib/date-utils';

interface FluctuationMessageProps {
  todayWeight: number;
  yesterdayWeight: number | null;
  unit: 'lbs' | 'kg';
}

export function FluctuationMessage({
  todayWeight,
  yesterdayWeight,
  unit,
}: FluctuationMessageProps) {
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Pick a stable random message per render cycle
  const message = useMemo(
    () => fluctuationMessages[Math.floor(Math.random() * fluctuationMessages.length)],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [todayWeight, yesterdayWeight]
  );

  useEffect(() => {
    async function checkVisibility() {
      // Check permanent dismissal
      const dismissed = await getItem(StorageKeys.FLUCTUATION_DISMISSED);
      if (dismissed === 'true') {
        setLoaded(true);
        return;
      }

      // Check if already shown today
      const lastShown = await getItem(StorageKeys.FLUCTUATION_LAST_SHOWN);
      const today = getLocalDate();
      if (lastShown === today) {
        setLoaded(true);
        return;
      }

      // Check if fluctuation detected
      const shouldShow = detectFluctuation(todayWeight, yesterdayWeight, unit);
      setVisible(shouldShow);
      setLoaded(true);
    }
    checkVisibility();
  }, [todayWeight, yesterdayWeight, unit]);

  if (!loaded || !visible) return null;

  const handleDismiss = async () => {
    setVisible(false);
    await setItem(StorageKeys.FLUCTUATION_LAST_SHOWN, getLocalDate());
  };

  const handleDontShowAgain = async () => {
    setVisible(false);
    await setItem(StorageKeys.FLUCTUATION_DISMISSED, 'true');
  };

  return (
    <Card className="relative mt-3 border-border bg-muted/50 px-4 py-3">
      {/* Dismiss X button */}
      <button
        type="button"
        onClick={handleDismiss}
        className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex gap-2.5 pr-6">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {message}
          </p>
          <button
            type="button"
            onClick={handleDontShowAgain}
            className="text-xs text-muted-foreground underline hover:text-foreground transition-colors"
          >
            Don&apos;t show again
          </button>
        </div>
      </div>
    </Card>
  );
}
