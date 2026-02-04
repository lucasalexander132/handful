import { useState, useRef } from 'react';
import { Download, Upload, AlertCircle, CheckCircle, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { downloadBackup, restoreFromFile } from '@/db/backup';
import { exportToCSV } from '@/lib/export';

export function BackupRestore() {
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setMessage(null);
    try {
      await downloadBackup();
      setMessage({ type: 'success', text: 'Backup downloaded successfully!' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to export backup'
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setMessage(null);

    const result = await restoreFromFile(file);

    if (result.success) {
      setMessage({ type: 'success', text: 'Data restored successfully! Refreshing...' });
      // Reload to ensure all components re-fetch data
      setTimeout(() => window.location.reload(), 1500);
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to restore backup' });
    }

    setIsImporting(false);
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExportCSV = async () => {
    try {
      await exportToCSV();
      setCsvStatus('CSV exported successfully');
      setTimeout(() => setCsvStatus(null), 3000);
    } catch (error) {
      setCsvStatus('Export failed');
      setTimeout(() => setCsvStatus(null), 3000);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Data Backup</CardTitle>
        <CardDescription>
          Protect your data by creating backups. Important for iOS users where data may be cleared.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && (
          <div
            className={`flex items-center gap-2 p-3 rounded-md ${
              message.type === 'success'
                ? 'bg-primary/10 text-primary'
                : 'bg-destructive/10 text-destructive'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <span className="text-sm">{message.text}</span>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleExport}
            disabled={isExporting}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Download Backup'}
          </Button>

          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="flex-1"
          >
            <Upload className="h-4 w-4 mr-2" />
            {isImporting ? 'Restoring...' : 'Restore Backup'}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>

        <p className="text-xs text-muted-foreground">
          Tip: Create regular backups, especially before iOS updates.
        </p>

        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleExportCSV}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Export as CSV
          </Button>
          {csvStatus && (
            <p className="text-sm text-muted-foreground text-center">{csvStatus}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Export all data as spreadsheet-compatible CSV
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
