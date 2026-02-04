import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deleteHungerLog, formatLogTime } from '@/db/operations';
import type { HungerLog } from '@/db/schema';

interface HungerLogItemProps {
  log: HungerLog;
  canDelete: boolean;
}

export function HungerLogItem({ log, canDelete }: HungerLogItemProps) {
  const handleDelete = async () => {
    if (log.id !== undefined) {
      await deleteHungerLog(log.id);
    }
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-primary" />
        <div>
          <p className="font-medium">Hunger: {log.level}/10</p>
          <p className="text-sm text-muted-foreground">
            at {formatLogTime(log.timestamp)}
          </p>
        </div>
      </div>

      {canDelete && (
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          className="touch-target text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
          <span className="sr-only">Delete</span>
        </Button>
      )}
    </div>
  );
}
