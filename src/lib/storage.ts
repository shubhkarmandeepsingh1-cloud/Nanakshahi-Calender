import type { AppSettings, ReminderSettings } from '../types/calendar';

const SETTINGS_KEY = 'nanakshahi_settings_v1';
const REMINDERS_KEY = 'nanakshahi_event_reminders_v1';
const SENT_NOTIF_KEY = 'nanakshahi_sent_notifications_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  version: 'sgpc',
  language: 'both',
  theme: 'light',
  fontScale: 'large',
  globalReminders: {
    dayBefore: false,
    onDay: false,
  },
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      globalReminders: {
        ...DEFAULT_SETTINGS.globalReminders,
        ...(parsed.globalReminders ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadEventReminders(): Record<string, ReminderSettings> {
  try {
    const raw = localStorage.getItem(REMINDERS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ReminderSettings>) : {};
  } catch {
    return {};
  }
}

export function saveEventReminders(map: Record<string, ReminderSettings>): void {
  try {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadSentNotifications(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(SENT_NOTIF_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function markNotificationSent(key: string): void {
  try {
    const existing = loadSentNotifications();
    existing[key] = true;
    localStorage.setItem(SENT_NOTIF_KEY, JSON.stringify(existing));
  } catch {
    // ignore
  }
}
