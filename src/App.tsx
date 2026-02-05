import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout";
import { OnboardingCarousel } from "@/components/onboarding";
import { MainScreen } from "@/components/main-screen";
import { SettingsScreen } from "@/components/settings";
import { BottomNav } from "@/components/navigation";
import { AddHandfulSheet, HistoryScreen } from "@/components/tracking";
import { useOnboardingComplete, useDateNavigation } from "@/hooks";

type Screen = 'today' | 'history' | 'settings';

function App() {
  const { isComplete, isLoading, completeOnboarding, resetOnboarding } = useOnboardingComplete();
  const dateNav = useDateNavigation();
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
        <MainScreen
          onOpenSettings={() => setCurrentScreen('settings')}
          dateNav={dateNav}
        />
      )}
      {currentScreen === 'history' && (
        <HistoryScreen />
      )}
      {currentScreen === 'settings' && (
        <SettingsScreen onBack={() => setCurrentScreen('today')} onViewTutorial={resetOnboarding} />
      )}

      <BottomNav
        activeTab={currentScreen === 'today' ? 'today' : currentScreen === 'history' ? 'history' : 'today'}
        onTabChange={(tab) => setCurrentScreen(tab as Screen)}
        onAddPress={() => setAddSheetOpen(true)}
      />

      <AddHandfulSheet open={addSheetOpen} onOpenChange={setAddSheetOpen} date={dateNav.selectedDate} />
    </AppShell>
  );
}

export default App;
