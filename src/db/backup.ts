import { exportDB, importDB } from 'dexie-export-import';
import { db } from './schema';

export async function exportDatabase(): Promise<Blob> {
  return await exportDB(db, { prettyJson: true });
}

export async function importDatabase(file: File): Promise<void> {
  // Close existing connection
  db.close();
  // Import creates new database
  await importDB(file);
  // Reopen our typed instance
  await db.open();
}

export async function downloadBackup(): Promise<void> {
  const blob = await exportDatabase();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `handful-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function restoreFromFile(file: File): Promise<{ success: boolean; error?: string }> {
  try {
    await importDatabase(file);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during restore'
    };
  }
}
