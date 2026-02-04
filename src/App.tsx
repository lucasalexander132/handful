import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout";
import { OnboardingCarousel } from "@/components/onboarding";
import { MainScreen } from "@/components/main-screen";
import { SettingsScreen } from "@/components/settings";
import { BottomNav } from "@/components/navigation";
import { AddHandfulSheet } from "@/components/tracking";
import { useOnboardingComplete } from "@/hooks";

type Screen = 'today' | 'history' | 'settings';

function App() {
  const { isComplete, isLoading, completeOnboarding, resetOnboarding } = useOnboardingComplete();
  const [mounted, setMounted] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('today');
  const [addSheetOpen, setAddSheetOpen] = useState(false);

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
      {currentScreen === 'today' && (
        <MainScreen onOpenSettings={() => setCurrentScreen('settings')} />
      )}
      {currentScreen === 'history' && (
        <div className="flex-1 flex items-center justify-center p-4">
          <p className="text-muted-foreground">History view coming in a future plan</p>
        </div>
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen onBack={() => setCurrentScreen('today')} onViewTutorial={resetOnboarding} />
      )}

      <BottomNav
        activeTab={currentScreen === 'today' ? 'today' : currentScreen === 'history' ? 'history' : 'today'}
        onTabChange={(tab) => setCurrentScreen(tab as Screen)}
        onAddPress={() => setAddSheetOpen(true)}
      />

      <AddHandfulSheet open={addSheetOpen} onOpenChange={setAddSheetOpen} />
    </AppShell>
  );
}

export default App;
