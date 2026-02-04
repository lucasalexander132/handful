import { useState, useCallback } from 'react';
import { getLocalDate, addDays, isToday, isFuture } from '@/lib/date-utils';

export function useDateNavigation() {
  const [selectedDate, setSelectedDate] = useState(getLocalDate());

  const goToPreviousDay = useCallback(() => {
    setSelectedDate(prev => addDays(prev, -1));
  }, []);

  const goToNextDay = useCallback(() => {
    setSelectedDate(prev => {
      const next = addDays(prev, 1);
      // Prevent navigating to future
      return isFuture(next) ? prev : next;
    });
  }, []);

  const goToToday = useCallback(() => {
    setSelectedDate(getLocalDate());
  }, []);

  return {
    selectedDate,
    setSelectedDate,
    goToPreviousDay,
    goToNextDay,
    goToToday,
    isToday: isToday(selectedDate),
    canGoForward: !isToday(selectedDate),
  };
}
