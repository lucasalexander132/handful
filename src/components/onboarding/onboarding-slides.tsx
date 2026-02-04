import { Apple, Utensils, Heart } from 'lucide-react';

export interface OnboardingSlide {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string; // Tailwind class for icon background
}

export const onboardingSlides: OnboardingSlide[] = [
  {
    title: "Welcome to Handful",
    description: "A simple way to track what you eat. No calorie counting, no stress — just handfuls.",
    icon: <Apple className="h-16 w-16" />,
    color: "bg-primary/20 text-primary"
  },
  {
    title: "Three Categories",
    description: "Fruits & Veggies are free. Carbs & Protein count as 1. Treats & Cheats count as 2. That's it!",
    icon: <Utensils className="h-16 w-16" />,
    color: "bg-secondary/20 text-secondary"
  },
  {
    title: "Build Awareness",
    description: "Under 6 = losing, 6-8 = maintaining, over 10 = gaining. No judgment — just awareness.",
    icon: <Heart className="h-16 w-16" />,
    color: "bg-accent/20 text-accent"
  }
];
