import { cn } from '@/lib/utils';
import type { FoodLog } from '@/db/schema';

type Category = FoodLog['category'];

interface HandfulTypeButtonProps {
  category: Category;
  onClick: (category: Category) => void;
  disabled?: boolean;
}

// Color coding per user decision - abstract, no food imagery
const categoryStyles: Record<Category, { bg: string; label: string }> = {
  'fruits-veggies': {
    bg: 'bg-green-600 hover:bg-green-700 active:bg-green-800',
    label: 'Fruits & Veggies',
  },
  'carbs-protein': {
    bg: 'bg-amber-700 hover:bg-amber-800 active:bg-amber-900',
    label: 'Carbs & Protein',
  },
  'treats-cheats': {
    bg: 'bg-orange-500 hover:bg-orange-600 active:bg-orange-700',
    label: 'Treats & Cheats',
  },
};

export function HandfulTypeButton({ category, onClick, disabled }: HandfulTypeButtonProps) {
  const style = categoryStyles[category];

  return (
    <button
      type="button"
      onClick={() => onClick(category)}
      disabled={disabled}
      className={cn(
        'flex-1 py-6 px-3 rounded-xl text-white font-semibold text-sm',
        'touch-target transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        style.bg
      )}
    >
      {style.label}
    </button>
  );
}
