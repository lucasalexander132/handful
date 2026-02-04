import { useEffect, useState } from 'react';
import { useTheme } from "next-themes";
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
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-4 bg-background text-foreground">
      <h1 className="text-4xl font-bold text-primary">Handful</h1>

      <div className="text-sm text-muted-foreground space-y-1">
        <p>Theme: {theme}</p>
        <p>Storage persisted: {isPersisted === null ? 'checking...' : isPersisted ? '✓ Yes' : '✗ No'}</p>
        <p>Onboarding: {isLoading ? 'loading...' : isComplete ? '✓ Complete' : '✗ Not complete'}</p>
        <p>Today's handful total: {totalHandfuls ?? 'loading...'}</p>
      </div>

      <button
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        className="px-4 py-2 bg-primary text-primary-foreground rounded touch-target"
      >
        Toggle Theme
      </button>

      {dbReady ? (
        <div className="flex flex-col gap-2">
          <button
            onClick={handleAddLog}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Test: Add Carbs/Protein Log
          </button>

          <button
            onClick={handleDownloadBackup}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Test: Download Backup
          </button>

          <button
            onClick={handleTestStorage}
            className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Test: Storage (localStorage)
          </button>

          <button
            onClick={completeOnboarding}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Test: Complete Onboarding
          </button>

          <button
            onClick={resetOnboarding}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Test: Reset Onboarding
          </button>

          <div className="mt-4">
            <h2 className="text-xl font-semibold mb-2">Today's Logs: {logs?.length ?? 0}</h2>
            {logs && logs.map(log => (
              <div key={log.id} className="text-sm">
                {log.category}: {log.handfuls} handful(s) at {new Date(log.timestamp).toLocaleTimeString()}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p>Loading database...</p>
      )}
    </div>
  );
}

export default App;
