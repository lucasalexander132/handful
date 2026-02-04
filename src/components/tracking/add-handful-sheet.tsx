import { useState } from 'react';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { HandfulTypeButton } from './handful-type-button';
import { HungerInput } from './hunger-input';
import { addFoodLog, addHungerLog } from '@/db/operations';
import type { FoodLog } from '@/db/schema';

type Category = FoodLog['category'];

interface AddHandfulSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddHandfulSheet({ open, onOpenChange }: AddHandfulSheetProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isLogging, setIsLogging] = useState(false);

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
  };

  const handleHungerSelect = async (level: number) => {
    if (!selectedCategory || isLogging) return;

    setIsLogging(true);
    try {
      // Log both food and hunger
      await addFoodLog(selectedCategory, 1);
      await addHungerLog(level);

      // Close sheet and reset after logging
      setSelectedCategory(null);
      onOpenChange(false);
    } finally {
      setIsLogging(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset state when closing
      setSelectedCategory(null);
    }
    onOpenChange(newOpen);
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent className="px-4 pb-8">
        <DrawerHeader className="text-center">
          <DrawerTitle>
            {selectedCategory ? 'Hunger Level' : 'Add Handful'}
          </DrawerTitle>
        </DrawerHeader>

        {!selectedCategory ? (
          // Step 1: Select type
          <div className="flex gap-3 py-4">
            <HandfulTypeButton
              category="fruits-veggies"
              onClick={handleCategorySelect}
            />
            <HandfulTypeButton
              category="carbs-protein"
              onClick={handleCategorySelect}
            />
            <HandfulTypeButton
              category="treats-cheats"
              onClick={handleCategorySelect}
            />
          </div>
        ) : (
          // Step 2: Select hunger level
          <div className="py-4">
            <HungerInput onSelect={handleHungerSelect} />
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="mt-4 w-full py-2 text-sm text-muted-foreground"
            >
              Back to type selection
            </button>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
