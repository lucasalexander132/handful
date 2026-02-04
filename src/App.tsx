import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout";
import { OnboardingCarousel } from "@/components/onboarding";
import { MainScreen } from "@/components/main-screen";
import { SettingsScreen } from "@/components/settings";
import { useOnboardingComplete } from "@/hooks";

type Screen = 'main' | 'settings';

function App() {
  const { isComplete, isLoading, completeOnboarding, resetOnboarding } = useOnboardingComplete();
  const [mounted, setMounted] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('main');

  useEffect(() => setMounted(true), []);

  // Show nothing until client-side theme is resolved
  if (!mounted || isLoading) {
    return (
      <AppShell>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      </AppShell>
    );
  }

  // Show onboarding for first-time users
  if (!isComplete) {
    return (
      <AppShell>
        <OnboardingCarousel onComplete={completeOnboarding} />
      </AppShell>
    );
  }

  // Main app with navigation
  return (
    <AppShell>
      {currentScreen === 'main' && (
        <MainScreen onOpenSettings={() => setCurrentScreen('settings')} />
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen onBack={() => setCurrentScreen('main')} onViewTutorial={resetOnboarding} />
      )}
    </AppShell>
  );
}

export default App;
