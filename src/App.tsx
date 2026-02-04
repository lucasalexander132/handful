import { useEffect, useState } from 'react';
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { db } from './db/schema';
import { addFoodLog } from './db/operations';
import { downloadBackup } from './db/backup';
import { usePersistentStorage, useTodayFoodLogs, useOnboardingComplete, useTodayHandfulTotal } from './hooks';
import { setItem, getItem } from './lib/storage';

function App() {
  const [dbReady, setDbReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const logs = useTodayFoodLogs(); // Live query - auto-updates when data changes
  const totalHandfuls = useTodayHandfulTotal();
  const isPersisted = usePersistentStorage();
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

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <h1 className="text-2xl font-bold text-primary mb-4">Handful</h1>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Design System Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-1 mb-4">
            <p>Theme: {theme}</p>
            <p>Storage persisted: {isPersisted === null ? 'checking...' : isPersisted ? '✓ Yes' : '✗ No'}</p>
            <p>Onboarding: {isLoading ? 'loading...' : isComplete ? '✓ Complete' : '✗ Not complete'}</p>
            <p>Today's handful total: {totalHandfuls ?? 'loading...'}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              Toggle Theme
            </Button>
            <Button variant="secondary" onClick={handleAddLog} disabled={!dbReady}>
              Add Log
            </Button>
            <Button variant="outline" onClick={handleDownloadBackup} disabled={!dbReady}>
              Download Backup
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
  );
}

export default App;
