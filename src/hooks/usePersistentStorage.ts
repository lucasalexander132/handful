import { useEffect, useState } from 'react';

export function usePersistentStorage() {
  const [isPersisted, setIsPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    async function requestPersistence() {
      if (navigator.storage && navigator.storage.persist) {
        const persisted = await navigator.storage.persist();
        setIsPersisted(persisted);
        if (!persisted) {
          console.warn('Storage persistence not granted - data may be evicted on iOS');
        }
      } else {
        // API not available (older browsers)
        setIsPersisted(false);
      }
    }
    requestPersistence();
  }, []);

  return isPersisted;
}
