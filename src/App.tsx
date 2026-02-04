import { useEffect, useState } from 'react';
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AppShell } from "@/components/layout";
import { OnboardingCarousel } from "@/components/onboarding";
import { db } from './db/schema';
import { addFoodLog } from './db/operations';
import { downloadBackup } from './db/backup';
import { useTodayFoodLogs, useOnboardingComplete, useTodayHandfulTotal } from './hooks';
import { setItem, getItem } from './lib/storage';

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const logs = useTodayFoodLogs(); // Live query - auto-updates when data changes
  const totalHandfuls = useTodayHandfulTotal();
  const { isComplete, isLoading, completeOnboarding, resetOnboarding } = useOnboardingComplete();
  const { theme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    // Initialize database connection
    db.open().then(() => {
      setDbReady(true);
    });
  }, []);

  async function handleAddLog() {
    await addFoodLog('carbs-protein', 1);
    // No need to reload - useTodayFoodLogs hook auto-updates
  }

  async function handleDownloadBackup() {
    await downloadBackup();
    alert('Backup downloaded!');
  }

  async function handleTestStorage() {
    await setItem('test-key', 'test-value');
    const value = await getItem('test-key');
    alert(`Storage test: ${value} (check localStorage in DevTools)`);
  }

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

  // Main app content (placeholder for now)
  return (
    <AppShell>
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-primary mb-4">Handful</h1>

        <Card className="mb-4">
          <CardHeader>
            <CardTitle>Welcome Back!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You've completed onboarding. This will be the main screen.
            </p>
            <div className="flex gap-2 flex-wrap">
              <Button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                variant="outline"
              >
                Toggle Theme ({theme})
              </Button>
              <Button
                onClick={resetOnboarding}
                variant="secondary"
              >
                Reset Onboarding
              </Button>
            </div>
          </CardContent>
        </Card>

        {dbReady ? (
          <Card>
            <CardHeader>
              <CardTitle>Today's Logs: {logs?.length ?? 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {logs && logs.map(log => (
                  <div key={log.id} className="text-sm text-muted-foreground">
                    {log.category}: {log.handfuls} handful(s) at {new Date(log.timestamp).toLocaleTimeString()}
                  </div>
                ))}
                {(!logs || logs.length === 0) && (
                  <p className="text-sm text-muted-foreground">No logs yet today</p>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <p className="text-muted-foreground">Loading database...</p>
        )}
      </div>
    </AppShell>
  );
}

export default App;
