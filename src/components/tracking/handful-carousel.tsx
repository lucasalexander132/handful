import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { cn } from '@/lib/utils';
import type { FoodLog } from '@/db/schema';

type Category = FoodLog['category'];

interface HandfulCarouselProps {
  onSelect: (category: Category) => void;
  disabled?: boolean;
}

const categories: { id: Category; label: string; image: string }[] = [
  {
    id: 'fruits-veggies',
    label: 'Fruits & Veggies',
    image: '/images/handful_veggies.png',
  },
  {
    id: 'carbs-protein',
    label: 'Carbs & Protein',
    image: '/images/handful_normal.png',
  },
  {
    id: 'treats-cheats',
    label: 'Treats & Cheats',
    image: '/images/handful_candies.png',
  },
];

export function HandfulCarousel({ onSelect, disabled }: HandfulCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'center',
    containScroll: false,
    startIndex: 1,
  });
  const [selectedIndex, setSelectedIndex] = useState(1);

  const onEmblaSelect = useCallback(() => {
    if (!emblaApi) return;
    // Map the internal index back to 0-2 range for our 3 categories
    setSelectedIndex(emblaApi.selectedScrollSnap() % categories.length);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onEmblaSelect();
    emblaApi.on('select', onEmblaSelect);
    return () => { emblaApi.off('select', onEmblaSelect); };
  }, [emblaApi, onEmblaSelect]);

  const handleTap = () => {
    if (disabled) return;
    onSelect(categories[selectedIndex].id);
  };

  return (
    <div className="space-y-2">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {categories.map((cat, index) => {
            const isActive = index === selectedIndex;
            return (
              <div
                key={cat.id}
                className="flex-[0_0_85%] min-w-0 px-4"
              >
                <div
                  className={cn(
                    'w-full text-center transition-all duration-200',
                    isActive ? 'scale-100 opacity-100' : 'scale-90 opacity-50'
                  )}
                >
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="w-full aspect-square object-cover rounded-full"
                    draggable={false}
                  />
                  <div className="text-lg font-semibold text-foreground mt-1">{cat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dot indicators */}
      <div className="flex justify-center gap-2">
        {categories.map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-2 rounded-full transition-all',
              index === selectedIndex
                ? 'w-6 bg-primary'
                : 'w-2 bg-muted-foreground/30'
            )}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={handleTap}
        disabled={disabled}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Log
      </button>
    </div>
  );
}
