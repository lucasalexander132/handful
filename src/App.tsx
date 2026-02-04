import { useEffect, useState } from 'react';
import { db } from './db/schema';
import { addFoodLog, getTodayFoodLogs, type FoodLog } from './db/operations';

function App() {
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [dbReady, setDbReady] = useState(false);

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

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 p-4">
      <h1 className="text-4xl font-bold">Handful</h1>

      {dbReady ? (
        <div className="flex flex-col gap-2">
          <button
            onClick={handleAddLog}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Test: Add Carbs/Protein Log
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
