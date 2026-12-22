import type { AppSettings, CalendarEvent, ReminderSettings } from '../types/calendar';
import { addDaysIso, formatGregorianReadable, getTodayLocalIso, toGurmukhiNumerals } from './nanakshahi';
import { loadSentNotifications, markNotificationSent } from './storage';

export interface DueReminderAlert {
  id: string;
  event: CalendarEvent;
  timing: 'on_day' | 'day_before';
}

export function getEffectiveReminder(
  eventId: string,
  perEvent: Record<string, ReminderSettings>,
  globalReminders: ReminderSettings
): ReminderSettings {
  const custom = perEvent[eventId];
  return {
    dayBefore: custom ? custom.dayBefore : globalReminders.dayBefore,
    onDay: custom ? custom.onDay : globalReminders.onDay,
  };
}

export function computeDueReminders(
  events: CalendarEvent[],
  perEvent: Record<string, ReminderSettings>,
  settings: AppSettings,
  todayIso: string = getTodayLocalIso()
): DueReminderAlert[] {
  const tomorrowIso = addDaysIso(todayIso, 1);
  const alerts: DueReminderAlert[] = [];

  for (const ev of events) {
    const pref = getEffectiveReminder(ev.id, perEvent, settings.globalReminders);
    if (pref.onDay && ev.gregorianDate === todayIso) {
      alerts.push({ id: `${ev.id}:on_day:${todayIso}`, event: ev, timing: 'on_day' });
    }
    if (pref.dayBefore && ev.gregorianDate === tomorrowIso) {
      alerts.push({ id: `${ev.id}:day_before:${todayIso}`, event: ev, timing: 'day_before' });
    }
  }
  return alerts;
}

export function dispatchBrowserNotifications(alerts: DueReminderAlert[], lang: AppSettings['language']): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const sent = loadSentNotifications();
  for (const alert of alerts) {
    if (sent[alert.id]) continue;

    const timingEn = alert.timing === 'on_day' ? 'Today' : 'Tomorrow';
    const timingPa = alert.timing === 'on_day' ? 'ਅੱਜ' : 'ਕੱਲ੍ਹ';
    const title =
      lang === 'pa'
        ? `${timingPa}: ${alert.event.title.pa}`
        : lang === 'en'
          ? `${timingEn}: ${alert.event.title.en}`
          : `${timingPa} / ${timingEn}: ${alert.event.title.pa}`;

    const nDate = alert.event.resolvedNanakshahi;
    const bodyPa = nDate
      ? `${toGurmukhiNumerals(nDate.day)} ${nDate.monthMeta.pa} ${toGurmukhiNumerals(nDate.samvat)}`
      : '';
    const bodyEn = `${formatGregorianReadable(alert.event.gregorianDate, 'en')}${
      nDate ? ` (${nDate.day} ${nDate.monthMeta.en} ${nDate.samvat})` : ''
    }`;

    try {
      new Notification(title, {
        body: lang === 'pa' ? bodyPa : lang === 'en' ? bodyEn : `${bodyPa} • ${bodyEn}`,
        icon: '/icons/icon.svg',
      });
      markNotificationSent(alert.id);
    } catch {
      // fallback silently to in-app alert banner
    }
  }
}
