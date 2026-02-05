import { useState, useEffect, useCallback } from 'react';
import { StorageKeys, getItem, setItem, getBoolean, setBoolean } from '@/lib/storage';
import {
  isNativeNotificationsAvailable,
  requestNotificationPermission,
  scheduleDailyReminders,
  cancelAllReminders,
} from '@/lib/notification-service';

const DEFAULT_MORNING_HOUR = 8;
const DEFAULT_MORNING_MINUTE = 0;
const DEFAULT_EVENING_HOUR = 19;
const DEFAULT_EVENING_MINUTE = 0;

export function useNotifications() {
  const [enabled, setEnabledState] = useState(false);
  const [morningTime, setMorningTimeState] = useState({ hour: DEFAULT_MORNING_HOUR, minute: DEFAULT_MORNING_MINUTE });
  const [eveningTime, setEveningTimeState] = useState({ hour: DEFAULT_EVENING_HOUR, minute: DEFAULT_EVENING_MINUTE });
  const [isNative] = useState(() => isNativeNotificationsAvailable());
  const [isLoaded, setIsLoaded] = useState(false);

  // Load persisted settings on mount
  useEffect(() => {
    async function load() {
      const storedEnabled = await getBoolean(StorageKeys.NOTIFICATIONS_ENABLED);
      const storedMH = await getItem(StorageKeys.MORNING_REMINDER_HOUR);
      const storedMM = await getItem(StorageKeys.MORNING_REMINDER_MINUTE);
      const storedEH = await getItem(StorageKeys.EVENING_REMINDER_HOUR);
      const storedEM = await getItem(StorageKeys.EVENING_REMINDER_MINUTE);

      setEnabledState(storedEnabled);
      setMorningTimeState({
        hour: storedMH !== null ? parseInt(storedMH, 10) : DEFAULT_MORNING_HOUR,
        minute: storedMM !== null ? parseInt(storedMM, 10) : DEFAULT_MORNING_MINUTE,
      });
      setEveningTimeState({
        hour: storedEH !== null ? parseInt(storedEH, 10) : DEFAULT_EVENING_HOUR,
        minute: storedEM !== null ? parseInt(storedEM, 10) : DEFAULT_EVENING_MINUTE,
      });
      setIsLoaded(true);
    }
    load();
  }, []);

  const setEnabled = useCallback(async (value: boolean) => {
    setEnabledState(value);
    await setBoolean(StorageKeys.NOTIFICATIONS_ENABLED, value);

    if (value) {
      const granted = await requestNotificationPermission();
      if (granted) {
        // Use current state values for scheduling
        const mh = parseInt((await getItem(StorageKeys.MORNING_REMINDER_HOUR)) ?? String(DEFAULT_MORNING_HOUR), 10);
        const mm = parseInt((await getItem(StorageKeys.MORNING_REMINDER_MINUTE)) ?? String(DEFAULT_MORNING_MINUTE), 10);
        const eh = parseInt((await getItem(StorageKeys.EVENING_REMINDER_HOUR)) ?? String(DEFAULT_EVENING_HOUR), 10);
        const em = parseInt((await getItem(StorageKeys.EVENING_REMINDER_MINUTE)) ?? String(DEFAULT_EVENING_MINUTE), 10);
        await scheduleDailyReminders(mh, mm, eh, em);
      } else {
        // Permission denied, disable
        setEnabledState(false);
        await setBoolean(StorageKeys.NOTIFICATIONS_ENABLED, false);
      }
    } else {
      await cancelAllReminders();
    }
  }, []);

  const setMorningTime = useCallback(async (hour: number, minute: number) => {
    setMorningTimeState({ hour, minute });
    await setItem(StorageKeys.MORNING_REMINDER_HOUR, String(hour));
    await setItem(StorageKeys.MORNING_REMINDER_MINUTE, String(minute));

    const currentEnabled = await getBoolean(StorageKeys.NOTIFICATIONS_ENABLED);
    if (currentEnabled) {
      const eh = parseInt((await getItem(StorageKeys.EVENING_REMINDER_HOUR)) ?? String(DEFAULT_EVENING_HOUR), 10);
      const em = parseInt((await getItem(StorageKeys.EVENING_REMINDER_MINUTE)) ?? String(DEFAULT_EVENING_MINUTE), 10);
      await scheduleDailyReminders(hour, minute, eh, em);
    }
  }, []);

  const setEveningTime = useCallback(async (hour: number, minute: number) => {
    setEveningTimeState({ hour, minute });
    await setItem(StorageKeys.EVENING_REMINDER_HOUR, String(hour));
    await setItem(StorageKeys.EVENING_REMINDER_MINUTE, String(minute));

    const currentEnabled = await getBoolean(StorageKeys.NOTIFICATIONS_ENABLED);
    if (currentEnabled) {
      const mh = parseInt((await getItem(StorageKeys.MORNING_REMINDER_HOUR)) ?? String(DEFAULT_MORNING_HOUR), 10);
      const mm = parseInt((await getItem(StorageKeys.MORNING_REMINDER_MINUTE)) ?? String(DEFAULT_MORNING_MINUTE), 10);
      await scheduleDailyReminders(mh, mm, hour, minute);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    return requestNotificationPermission();
  }, []);

  return {
    enabled,
    morningTime,
    eveningTime,
    isNative,
    isLoaded,
    setEnabled,
    setMorningTime,
    setEveningTime,
    requestPermission,
  };
}
