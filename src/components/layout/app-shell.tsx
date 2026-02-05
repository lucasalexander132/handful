import type { ReactNode } from 'react';
import { OfflineIndicator } from './offline-indicator';
import { usePersistentStorage } from '@/hooks';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  // Request persistent storage on mount (for iOS data protection)
  usePersistentStorage();

  return (
    <div className="fixed inset-0 bg-background text-foreground flex flex-col">
      <OfflineIndicator />

      {/* Safe area padding for notched devices */}
      <div
        className="flex-1 flex flex-col min-h-0"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {children}
      </div>
    </div>
  );
}
