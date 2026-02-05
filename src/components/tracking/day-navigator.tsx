import { useCallback, useEffect, useRef } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { formatDisplayDate, addDays, isToday, isFuture } from '@/lib/date-utils';
import { cn } from '@/lib/utils';

interface DayNavigatorProps {
  date: string;
  onDateChange: (date: string) => void;
}

// Generate a window of dates around the selected date
const WINDOW = 14; // days back from today

function buildDates(today: string): string[] {
  const dates: string[] = [];
  for (let i = WINDOW; i >= 0; i--) {
    dates.push(addDays(today, -i));
  }
  return dates;
}

export function DayNavigator({ date, onDateChange }: DayNavigatorProps) {
  const dates = useRef(buildDates(date)).current;
  const currentIndex = dates.indexOf(date);
  const startIndex = currentIndex >= 0 ? currentIndex : dates.length - 1;

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'center',
    containScroll: false,
    startIndex,
  });

  const suppressRef = useRef(false);

  // Sync carousel position when date changes externally
  useEffect(() => {
    if (!emblaApi || suppressRef.current) {
      suppressRef.current = false;
      return;
    }
    const idx = dates.indexOf(date);
    if (idx >= 0 && idx !== emblaApi.selectedScrollSnap()) {
      emblaApi.scrollTo(idx);
    }
  }, [emblaApi, date, dates]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    const newDate = dates[idx];
    if (newDate && newDate !== date && !isFuture(newDate)) {
      suppressRef.current = true;
      onDateChange(newDate);
    }
  }, [emblaApi, dates, date, onDateChange]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    return () => { emblaApi.off('select', onSelect); };
  }, [emblaApi, onSelect]);

  return (
    <div className="overflow-hidden py-2" ref={emblaRef}>
      <div className="flex">
        {dates.map((d) => {
          const isActive = d === date;
          const today = isToday(d);
          return (
            <div
              key={d}
              className="flex-[0_0_60%] min-w-0 px-2"
            >
              <div
                className={cn(
                  'text-center py-2 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-primary/10'
                    : 'opacity-40'
                )}
              >
                <span className={cn(
                  'text-lg font-semibold',
                  isActive && 'text-primary'
                )}>
                  {today ? `Today` : formatDisplayDate(d)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
