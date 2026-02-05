import { useState, useCallback, useEffect } from 'react';
import { Scale, UtensilsCrossed } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { HungerInput } from './hunger-input';
import { HandfulCarousel } from './handful-carousel';
import { WeightKeypad } from './weight-keypad';
import { addFoodLog, addHungerLog, addWeightLog } from '@/db/operations';
import { useTodayWeight, useWeightHistory } from '@/hooks';
import { useWeightUnit } from '@/hooks/useWeightUnit';
import type { FoodLog } from '@/db/schema';

type Category = FoodLog['category'];
type Step = 'choice' | 'weight' | 'hunger';

interface AddHandfulSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
}

export function AddHandfulSheet({ open, onOpenChange, date }: AddHandfulSheetProps) {
  const [step, setStep] = useState<Step>('choice');
  const [hungerLevel, setHungerLevel] = useState<number | null>(null);
  const [isLogging, setIsLogging] = useState(false);

  const todayWeight = useTodayWeight();
  const { unit } = useWeightUnit();
  const weightHistory = useWeightHistory(30);

  // Auto-skip choice screen when weight already logged today
  useEffect(() => {
    if (open) {
      if (todayWeight) {
        setStep('hunger');
      } else {
        setStep('choice');
      }
    }
  }, [open, todayWeight]);

  const lastLoggedWeight = weightHistory && weightHistory.length > 0
    ? weightHistory[weightHistory.length - 1].weight
    : undefined;

  const handleHungerSelect = (level: number) => {
    setHungerLevel(level);
  };

  const handleCategorySelect = useCallback(async (category: Category) => {
    if (hungerLevel === null || isLogging) return;

    setIsLogging(true);
    try {
      await addFoodLog(category, 1, date);
      await addHungerLog(hungerLevel, date);

      onOpenChange(false);
    } finally {
      setIsLogging(false);
    }
  }, [hungerLevel, isLogging, date, onOpenChange]);

  const handleWeightLog = useCallback(async (weight: number) => {
    await addWeightLog(weight, unit);
    onOpenChange(false);
  }, [unit, onOpenChange]);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setHungerLevel(null);
      setStep('choice');
    }
    onOpenChange(newOpen);
  };

  // Determine drawer title based on current step
  const title = step === 'choice'
    ? 'What would you like to log?'
    : step === 'weight'
      ? 'Log Weight'
      : hungerLevel !== null
        ? 'Add Handful'
        : 'Hunger Level';

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="px-4 pb-8">
        <DrawerHeader className="text-center">
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>

        {/* Choice screen */}
        {step === 'choice' && (
          <div className="flex flex-col gap-4 py-4">
            <button
              type="button"
              onClick={() => setStep('weight')}
              className="flex items-center justify-center gap-3 h-14 w-full rounded-xl
                         bg-primary text-primary-foreground text-lg font-semibold
                         active:scale-[0.98] transition-transform"
            >
              <Scale className="h-5 w-5" />
              Log Weight
            </button>
            <button
              type="button"
              onClick={() => setStep('hunger')}
              className="flex items-center justify-center gap-3 h-14 w-full rounded-xl
                         bg-secondary text-foreground text-lg font-semibold
                         active:scale-[0.98] transition-transform"
            >
              <UtensilsCrossed className="h-5 w-5" />
              Log Food
            </button>
          </div>
        )}

        {/* Weight keypad screen */}
        {step === 'weight' && (
          <div className="py-2">
            <WeightKeypad
              initialWeight={lastLoggedWeight}
              unit={unit}
              onLog={handleWeightLog}
              onBack={() => setStep('choice')}
            />
          </div>
        )}

        {/* Hunger / Food flow (existing behavior) */}
        {step === 'hunger' && (
          <>
            {hungerLevel === null ? (
              <div className="py-4">
                <HungerInput onSelect={handleHungerSelect} />
              </div>
            ) : (
              <div>
                <div className="text-center mb-2">
                  <p className="text-sm text-muted-foreground">
                    Hunger: {hungerLevel}/10 — Swipe to pick, tap to log
                  </p>
                </div>
                <HandfulCarousel onSelect={handleCategorySelect} disabled={isLogging} />
                <button
                  type="button"
                  onClick={() => setHungerLevel(null)}
                  className="mt-2 w-full py-2 text-sm text-muted-foreground"
                >
                  Back to hunger level
                </button>
              </div>
            )}
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}
