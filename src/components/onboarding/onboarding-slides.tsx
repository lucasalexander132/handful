export interface OnboardingSlide {
  title: string;
  description: string;
  image: string;
  action?: string;
}

export const onboardingSlides: OnboardingSlide[] = [
  {
    title: "Welcome to Handful",
    description: "A simple way to track what you eat. No calorie counting, no stress — just handfuls.",
    image: "/images/handful_normal.png",
  },
  {
    title: "Three Categories",
    description: "Fruits & Veggies are free. Carbs & Protein count as 1. Treats & Cheats count as 2. That's it!",
    image: "/images/handful_veggies.png",
  },
  {
    title: "Build Awareness",
    description: "Under 6 = losing, 6-8 = maintaining, over 10 = gaining. No judgment — just awareness.",
    image: "/images/handful_candies.png",
  },
  {
    title: "Daily Reminders",
    description: "Get a morning nudge to weigh in and an evening reminder to log your food. You can change times in Settings.",
    image: "/images/handful_normal.png",
    action: "notification-prompt",
  },
];
