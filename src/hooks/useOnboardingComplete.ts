import { useState, useEffect, useCallback } from 'react';
import { getBoolean, setBoolean, StorageKeys } from '@/lib/storage';

export function useOnboardingComplete() {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const completed = await getBoolean(StorageKeys.HAS_COMPLETED_ONBOARDING);
        setIsComplete(completed);
      } catch (error) {
        console.error('Error checking onboarding status:', error);
        setIsComplete(false);
      } finally {
        setIsLoading(false);
      }
    }
    checkOnboarding();
  }, []);

  const completeOnboarding = useCallback(async () => {
    await setBoolean(StorageKeys.HAS_COMPLETED_ONBOARDING, true);
    setIsComplete(true);
  }, []);

  const resetOnboarding = useCallback(async () => {
    await setBoolean(StorageKeys.HAS_COMPLETED_ONBOARDING, false);
    setIsComplete(false);
  }, []);

  return {
    isComplete,
    isLoading,
    completeOnboarding,
    resetOnboarding
  };
}
