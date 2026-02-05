import { useState, useCallback } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { HungerInput } from './hunger-input';
import { HandfulCarousel } from './handful-carousel';
import { addFoodLog, addHungerLog } from '@/db/operations';
import type { FoodLog } from '@/db/schema';

type Category = FoodLog['category'];

interface AddHandfulSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
}

export function AddHandfulSheet({ open, onOpenChange, date }: AddHandfulSheetProps) {
  const [hungerLevel, setHungerLevel] = useState<number | null>(null);
  const [isLogging, setIsLogging] = useState(false);

  const handleHungerSelect = (level: number) => {
    setHungerLevel(level);
  };

  const handleCategorySelect = useCallback(async (category: Category) => {
    if (hungerLevel === null || isLogging) return;

    setIsLogging(true);
    try {
      await addFoodLog(category, 1, date);
      await addHungerLog(hungerLevel, date);

      setHungerLevel(null);
    } finally {
      setIsLogging(false);
    }
  }, [hungerLevel, isLogging, onOpenChange, date]);

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setHungerLevel(null);
    }
    onOpenChange(newOpen);
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="px-4 pb-8">
        <DrawerHeader className="text-center">
          <DrawerTitle>
            {hungerLevel !== null ? 'Add Handful' : 'Hunger Level'}
          </DrawerTitle>
        </DrawerHeader>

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
      </DrawerContent>
    </Drawer>
  );
}
