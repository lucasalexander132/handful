import { useEffect, useState } from 'react';
import { db } from './db/schema';
import { addFoodLog, getTodayFoodLogs, type FoodLog } from './db/operations';
import { downloadBackup } from './db/backup';
import { usePersistentStorage } from './hooks/usePersistentStorage';
import { setItem, getItem } from './lib/storage';

function App() {
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [dbReady, setDbReady] = useState(false);
  const isPersisted = usePersistentStorage();

  useEffect(() => {
    // Initialize database connection
    db.open().then(() => {
      setDbReady(true);
      loadLogs();
    });
  }, []);

  async function loadLogs() {
    const todayLogs = await getTodayFoodLogs();
    setLogs(todayLogs);
  }

  async function handleAddLog() {
    await addFoodLog('carbs-protein', 1);
    await loadLogs();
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

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-4">
      <h1 className="text-4xl font-bold">Handful</h1>

      <div className="text-sm">
        <p>Storage persisted: {isPersisted === null ? 'checking...' : isPersisted ? '✓ Yes' : '✗ No'}</p>
      </div>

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

          <div className="mt-4">
            <h2 className="text-xl font-semibold mb-2">Today's Logs: {logs.length}</h2>
            {logs.map(log => (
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
