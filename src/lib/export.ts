import Papa from 'papaparse';
import { db } from '@/db/schema';
import { format } from 'date-fns';

interface ExportRow {
  type: 'food' | 'hunger' | 'weight';
  date: string;
  category: string;
  handfuls: string;
  level: string;
  weight: string;
  timestamp: string;
}

export async function exportToCSV(): Promise<void> {
  // Gather all data
  const foodLogs = await db.foodLogs.toArray();
  const hungerLogs = await db.hungerLogs.toArray();
  const weightLogs = await db.weightLogs.toArray();

  // Transform to flat CSV-friendly format
  const rows: ExportRow[] = [
    ...foodLogs.map(log => ({
      type: 'food' as const,
      date: log.date,
      category: log.category,
      handfuls: String(log.handfuls),
      level: '',
      weight: '',
      timestamp: new Date(log.timestamp).toISOString(),
    })),
    ...hungerLogs.map(log => ({
      type: 'hunger' as const,
      date: log.date,
      category: '',
      handfuls: '',
      level: String(log.level),
      weight: '',
      timestamp: new Date(log.timestamp).toISOString(),
    })),
    ...weightLogs.map(log => ({
      type: 'weight' as const,
      date: log.date,
      category: '',
      handfuls: '',
      level: '',
      weight: String(log.weight),
      timestamp: new Date(log.timestamp).toISOString(),
    })),
  ];

  // Sort by timestamp
  rows.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  // Generate CSV with BOM for Excel compatibility
  const csv = Papa.unparse(rows, {
    header: true,
    columns: ['type', 'date', 'category', 'handfuls', 'level', 'weight', 'timestamp'],
  });

  // Download
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `handful-export-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
