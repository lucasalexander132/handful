import { useState, useEffect, useCallback } from 'react';
import { getItem, setItem, StorageKeys } from '@/lib/storage';

export type WeightUnit = 'lbs' | 'kg';

/**
 * Hook for reading and persisting the user's preferred weight unit.
 * Defaults to 'lbs' if no preference is stored.
 */
export function useWeightUnit() {
  const [unit, setUnitState] = useState<WeightUnit>('lbs');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadUnit() {
      const stored = await getItem(StorageKeys.PREFERRED_UNIT);
      if (stored === 'kg' || stored === 'lbs') {
        setUnitState(stored);
      }
      setIsLoaded(true);
    }
    loadUnit();
  }, []);

  const setUnit = useCallback(async (newUnit: WeightUnit) => {
    setUnitState(newUnit);
    await setItem(StorageKeys.PREFERRED_UNIT, newUnit);
  }, []);

  return { unit, setUnit, isLoaded };
}
