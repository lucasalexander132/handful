import { Preferences } from '@capacitor/preferences';
import { Capacitor } from '@capacitor/core';

// Keys for persistent storage (survives iOS data eviction)
export const StorageKeys = {
  HAS_COMPLETED_ONBOARDING: 'hasCompletedOnboarding',
  LAST_BACKUP_DATE: 'lastBackupDate',
  PREFERRED_UNIT: 'preferredUnit',
  FLUCTUATION_DISMISSED: 'fluctuationDismissed',
  FLUCTUATION_LAST_SHOWN: 'fluctuationLastShown',
} as const;

// Check if we're running in a native Capacitor environment
const isNative = Capacitor.isNativePlatform();

export async function setItem(key: string, value: string): Promise<void> {
  if (isNative) {
    await Preferences.set({ key, value });
  } else {
    // Fallback to localStorage for web development
    localStorage.setItem(key, value);
  }
}

export async function getItem(key: string): Promise<string | null> {
  if (isNative) {
    const { value } = await Preferences.get({ key });
    return value;
  } else {
    // Fallback to localStorage for web development
    return localStorage.getItem(key);
  }
}

export async function removeItem(key: string): Promise<void> {
  if (isNative) {
    await Preferences.remove({ key });
  } else {
    // Fallback to localStorage for web development
    localStorage.removeItem(key);
  }
}

// Convenience typed helpers
export async function setBoolean(key: string, value: boolean): Promise<void> {
  await setItem(key, value ? 'true' : 'false');
}

export async function getBoolean(key: string): Promise<boolean> {
  const value = await getItem(key);
  return value === 'true';
}
