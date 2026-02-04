import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { onboardingSlides } from './onboarding-slides';

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const onApiChange = useCallback((api: CarouselApi) => {
    if (!api) return;
    setApi(api);
    setCurrent(api.selectedScrollSnap());
    api.on('select', () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, []);

  const isLastSlide = current === onboardingSlides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      onComplete();
    } else {
      api?.scrollNext();
    }
  };

  return (
    <div className="flex flex-col h-full p-6">
      <Carousel
        setApi={onApiChange}
        className="flex-1"
      >
        <CarouselContent>
          {onboardingSlides.map((slide, index) => (
            <CarouselItem key={index}>
              <div className="flex flex-col items-center justify-center h-full text-center px-4 pt-12">
                <div className={`rounded-full p-6 mb-8 ${slide.color}`}>
                  {slide.icon}
                </div>
                <h2 className="text-2xl font-bold mb-4 text-foreground">
                  {slide.title}
                </h2>
                <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
                  {slide.description}
                </p>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Dot indicators */}
      <div className="flex justify-center gap-2 mb-6">
        {onboardingSlides.map((_, index) => (
          <div
            key={index}
            className={`h-2 rounded-full transition-all ${
              index === current
                ? 'w-8 bg-primary'
                : 'w-2 bg-muted-foreground/30'
            }`}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <Button
          onClick={handleNext}
          className="w-full"
          size="lg"
        >
          {isLastSlide ? "Get Started" : "Next"}
        </Button>
        <button
          onClick={onComplete}
          className="w-full text-sm text-muted-foreground py-2 touch-target"
        >
          Skip for now
        </button>
      </div>
    </div>
  );
}
