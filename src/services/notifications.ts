import * as Notifications from 'expo-notifications';

import type { Settings } from '@/services/db';
import { intervalLabel } from '@/utils/format';

const REMINDER_ID = 'pump-reminder';
const PHASE_ID_PREFIX = 'power-phase-';
const MAX_PHASE_ALERTS = 8;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type PermissionStatus = 'granted' | 'denied' | 'undetermined' | 'unavailable';

export async function getPermissionStatus(): Promise<PermissionStatus> {
  try {
    const p = await Notifications.getPermissionsAsync();
    if (p.granted) return 'granted';
    return p.canAskAgain ? 'undetermined' : 'denied';
  } catch {
    return 'unavailable';
  }
}

/** Asks only when the OS still allows asking; never re-prompts after a denial. */
export async function requestPermission(): Promise<PermissionStatus> {
  const status = await getPermissionStatus();
  if (status !== 'undetermined') return status;
  try {
    const p = await Notifications.requestPermissionsAsync();
    return p.granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

/** Replaces the pending reminder with one based on the last completed session. */
export async function syncReminder(settings: Settings, lastEndedAt: string | null) {
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
    if (!settings.remindersEnabled || !lastEndedAt) return;
    if ((await getPermissionStatus()) !== 'granted') return;

    const intervalMs = settings.reminderIntervalMinutes * 60_000;
    const due = new Date(lastEndedAt).getTime() + intervalMs;
    if (due <= Date.now()) return;

    await Notifications.scheduleNotificationAsync({
      identifier: REMINDER_ID,
      content: {
        title: 'Time for your next pumping session',
        body: `It's been ${intervalLabel(settings.reminderIntervalMinutes)} since your last pumping session. Ready to log another one?`,
        sound: true,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: due },
    });
  } catch (e) {
    console.warn('Could not schedule reminder', e);
  }
}

export async function cancelPhaseAlerts() {
  try {
    await Promise.all(
      Array.from({ length: MAX_PHASE_ALERTS }, (_, i) =>
        Notifications.cancelScheduledNotificationAsync(`${PHASE_ID_PREFIX}${i}`),
      ),
    );
  } catch {}
}

export async function schedulePhaseAlerts(alerts: { at: number; title: string; body: string }[]) {
  await cancelPhaseAlerts();
  try {
    if ((await getPermissionStatus()) !== 'granted') return;
    await Promise.all(
      alerts
        .filter((a) => a.at > Date.now())
        .map((a, i) =>
          Notifications.scheduleNotificationAsync({
            identifier: `${PHASE_ID_PREFIX}${i}`,
            content: { title: a.title, body: a.body, sound: true },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.at },
          }),
        ),
    );
  } catch (e) {
    console.warn('Could not schedule power pumping alerts', e);
  }
}
