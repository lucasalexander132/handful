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
    <div className="min-h-screen bg-background text-foreground">
      <OfflineIndicator />

      {/* Safe area padding for notched devices */}
      <div
        className="h-screen flex flex-col overflow-hidden"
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
