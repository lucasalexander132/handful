import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-secondary text-secondary-foreground px-4 py-2 text-center text-sm flex items-center justify-center gap-2">
      <WifiOff className="h-4 w-4" />
      <span>You're offline. Changes will be saved locally.</span>
    </div>
  );
}
