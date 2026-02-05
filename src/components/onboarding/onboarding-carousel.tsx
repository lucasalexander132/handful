import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { onboardingSlides } from './onboarding-slides';
import { useNotifications } from '@/hooks';

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const { requestPermission, setEnabled } = useNotifications();

  const onApiChange = useCallback((api: CarouselApi) => {
    if (!api) return;
    setApi(api);
    setCurrent(api.selectedScrollSnap());
    api.on('select', () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, []);

  const isLastSlide = current === onboardingSlides.length - 1;
  const currentSlide = onboardingSlides[current];
  const isNotificationSlide = currentSlide?.action === 'notification-prompt';

  const advance = () => {
    if (isLastSlide) {
      onComplete();
    } else {
      api?.scrollNext();
    }
  };

  const handleEnableReminders = async () => {
    const granted = await requestPermission();
    if (granted) {
      await setEnabled(true);
    }
    advance();
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Content area — vertically centered */}
      <div className="flex-1 flex items-center px-6">
        <Carousel
          setApi={onApiChange}
          className="w-full"
        >
          <CarouselContent>
            {onboardingSlides.map((slide, index) => (
              <CarouselItem key={index}>
                <div className="flex flex-col items-center text-center px-4">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-40 h-40 rounded-full object-cover mb-8"
                  />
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
      </div>

      {/* Bottom area — anchored for thumb access */}
      <div className="px-6 pb-6 pt-2">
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
          {isNotificationSlide ? (
            <>
              <Button
                onClick={handleEnableReminders}
                className="w-full"
                size="lg"
              >
                Enable Reminders
              </Button>
              <button
                onClick={advance}
                className="w-full text-sm text-muted-foreground py-2 touch-target"
              >
                Maybe Later
              </button>
            </>
          ) : (
            <>
              <Button
                onClick={advance}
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
