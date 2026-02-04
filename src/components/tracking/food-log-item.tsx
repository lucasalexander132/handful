import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deleteFoodLog, formatLogTime } from '@/db/operations';
import type { FoodLog } from '@/db/schema';

interface FoodLogItemProps {
  log: FoodLog;
  canDelete: boolean;  // Only allow delete for today
}

const categoryLabels: Record<FoodLog['category'], string> = {
  'fruits-veggies': 'Fruits & Veggies',
  'carbs-protein': 'Carbs & Protein',
  'treats-cheats': 'Treats & Cheats',
};

const categoryColors: Record<FoodLog['category'], string> = {
  'fruits-veggies': 'bg-green-600',
  'carbs-protein': 'bg-amber-700',
  'treats-cheats': 'bg-orange-500',
};

export function FoodLogItem({ log, canDelete }: FoodLogItemProps) {
  const handleDelete = async () => {
    if (log.id !== undefined) {
      await deleteFoodLog(log.id);
    }
  };

  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${categoryColors[log.category]}`} />
        <div>
          <p className="font-medium">{categoryLabels[log.category]}</p>
          <p className="text-sm text-muted-foreground">
            {log.handfuls} handful{log.handfuls > 1 ? 's' : ''} at {formatLogTime(log.timestamp)}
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
