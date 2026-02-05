import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

// Stable IDs for daily reminder notifications
const MORNING_NOTIFICATION_ID = 1001;
const EVENING_NOTIFICATION_ID = 1002;

/**
 * Check if native notifications are available (Capacitor native platform only).
 * Returns false on web/browser.
 */
export function isNativeNotificationsAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Request notification permission from the user.
 * Returns true if granted, false if denied or not on native platform.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNativeNotificationsAvailable()) return false;
  const result = await LocalNotifications.requestPermissions();
  return result.display === 'granted';
}

/**
 * Check current notification permission status.
 * Returns true if granted, false otherwise.
 */
export async function checkNotificationPermission(): Promise<boolean> {
  if (!isNativeNotificationsAvailable()) return false;
  const result = await LocalNotifications.checkPermissions();
  return result.display === 'granted';
}

/**
 * Schedule daily repeating reminders for morning (weight) and evening (food).
 * Cancels any existing reminders first to avoid duplicates.
 */
export async function scheduleDailyReminders(
  morningHour: number,
  morningMinute: number,
  eveningHour: number,
  eveningMinute: number
): Promise<void> {
  if (!isNativeNotificationsAvailable()) return;

  // Cancel existing reminders first
  await LocalNotifications.cancel({
    notifications: [
      { id: MORNING_NOTIFICATION_ID },
      { id: EVENING_NOTIFICATION_ID },
    ],
  });

  // Schedule new daily reminders
  await LocalNotifications.schedule({
    notifications: [
      {
        id: MORNING_NOTIFICATION_ID,
        title: 'Morning Check-in',
        body: 'Time to log your weight.',
        schedule: {
          on: { hour: morningHour, minute: morningMinute },
          repeats: true,
        },
      },
      {
        id: EVENING_NOTIFICATION_ID,
        title: 'Evening Check-in',
        body: 'How did your day go? Log your food.',
        schedule: {
          on: { hour: eveningHour, minute: eveningMinute },
          repeats: true,
        },
      },
    ],
  });
}

/**
 * Cancel all reminder notifications.
 */
export async function cancelAllReminders(): Promise<void> {
  if (!isNativeNotificationsAvailable()) return;

  await LocalNotifications.cancel({
    notifications: [
      { id: MORNING_NOTIFICATION_ID },
      { id: EVENING_NOTIFICATION_ID },
    ],
  });
}
