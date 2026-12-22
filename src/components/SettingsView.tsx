import { Bell, BookOpen, Calendar, Database, Languages, Moon, Sun, Type } from 'lucide-react';
import { useState } from 'react';
import type {
  AppSettings,
  CalendarConfigData,
  CalendarVersionId,
  FontScale,
  LanguageMode,
  ThemeMode,
} from '../types/calendar';

interface SettingsViewProps {
  config: CalendarConfigData;
  settings: AppSettings;
  totalEventsCount: number;
  isOfflineCached: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
}

export function SettingsView({
  config,
  settings,
  totalEventsCount,
  isOfflineCached,
  onUpdateSettings,
}: SettingsViewProps) {
  const { language } = settings;
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const requestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      new Notification('ਨਾਨਕਸ਼ਾਹੀ ਕੈਲੰਡਰ • Nanakshahi Calendar', {
        body:
          language === 'pa'
            ? 'ਯਾਦ-ਦਹਾਨੀ ਸੂਚਨਾਵਾਂ ਚਾਲੂ ਹੋ ਗਈਆਂ ਹਨ।'
            : 'Calendar reminders are now enabled.',
        icon: '/icons/icon.svg',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Calendar Version Selection */}
      <section className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-3 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span className="font-gurmukhi">
            {language === 'pa'
              ? 'ਕੈਲੰਡਰ ਸੰਸਕਰਣ ਚੁਣੋ'
              : language === 'en'
                ? 'Calendar Version'
                : 'ਕੈਲੰਡਰ ਸੰਸਕਰਣ • Calendar Version'}
          </span>
        </div>

        <div className="space-y-2.5">
          {(['sgpc', 'mool_2003'] as CalendarVersionId[]).map((verId) => {
            const ver = config.versions[verId];
            const selected = settings.version === verId;
            return (
              <label
                key={verId}
                className={`block rounded-2xl p-4 border cursor-pointer transition ${
                  selected
                    ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-500 ring-1 ring-amber-500'
                    : 'bg-[#faf7f2] dark:bg-[#0b1826] border-[#e7dfd3] dark:border-[#1e364d]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="calendarVersion"
                    checked={selected}
                    onChange={() => onUpdateSettings({ version: verId })}
                    className="mt-1 accent-amber-600 w-4 h-4"
                  />
                  <div className="space-y-1">
                    <div className="font-gurmukhi font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {language === 'pa'
                        ? ver.name.pa
                        : language === 'en'
                          ? ver.name.en
                          : `${ver.name.pa} • ${ver.name.en}`}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-gurmukhi leading-relaxed">
                      {language === 'pa' ? ver.description.pa : ver.description.en}
                    </p>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Language Toggle */}
      <section className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-3 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Languages className="w-4 h-4 text-sky-700 dark:text-sky-400" />
          <span className="font-gurmukhi">
            {language === 'pa' ? 'ਭਾਸ਼ਾ' : 'Display Language'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'pa', label: 'ਪੰਜਾਬੀ' },
              { id: 'en', label: 'English' },
              { id: 'both', label: 'ਦੋਵੇਂ / Both' },
            ] as Array<{ id: LanguageMode; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdateSettings({ language: opt.id })}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold font-gurmukhi border transition ${
                settings.language === opt.id
                  ? 'bg-[#0f3d56] text-white border-[#0f3d56]'
                  : 'bg-[#faf7f2] dark:bg-[#0b1826] text-slate-700 dark:text-slate-200 border-[#e7dfd3] dark:border-[#1e364d]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Theme & Font Scale */}
      <section className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-4 shadow-xs">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Sun className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="font-gurmukhi">{language === 'pa' ? 'ਰੰਗ-ਰੂਪ (Theme)' : 'Appearance'}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', pa: 'ਰੌਸ਼ਨੀ', en: 'Light', Icon: Sun },
                { id: 'dark', pa: 'ਗੂੜ੍ਹਾ', en: 'Dark', Icon: Moon },
                { id: 'system', pa: 'ਸਿਸਟਮ', en: 'Auto', Icon: Sun },
              ] as Array<{ id: ThemeMode; pa: string; en: string; Icon: typeof Sun }>
            ).map(({ id, pa, en, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ theme: id })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold font-gurmukhi border flex items-center justify-center gap-1.5 transition ${
                  settings.theme === id
                    ? 'bg-[#0f3d56] text-white border-[#0f3d56]'
                    : 'bg-[#faf7f2] dark:bg-[#0b1826] text-slate-700 dark:text-slate-200 border-[#e7dfd3] dark:border-[#1e364d]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{language === 'pa' ? pa : en}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Type className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-gurmukhi">
              {language === 'pa' ? 'ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ (ਗੁਰਮੁਖੀ)' : 'Gurmukhi Font Size'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'standard', pa: 'ਮੱਧਮ', en: 'Standard' },
                { id: 'large', pa: 'ਵੱਡਾ', en: 'Large' },
                { id: 'xlarge', pa: 'ਬਹੁਤ ਵੱਡਾ', en: 'Extra Large' },
              ] as Array<{ id: FontScale; pa: string; en: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({ fontScale: opt.id })}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold font-gurmukhi border transition ${
                  settings.fontScale === opt.id
                    ? 'bg-amber-500 text-slate-950 border-amber-500'
                    : 'bg-[#faf7f2] dark:bg-[#0b1826] text-slate-700 dark:text-slate-200 border-[#e7dfd3] dark:border-[#1e364d]'
                }`}
              >
                {language === 'pa' ? opt.pa : opt.en}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Global Reminders */}
      <section className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="font-gurmukhi">
              {language === 'pa' ? 'ਯਾਦ-ਦਹਾਨੀ ਸੈਟਿੰਗਜ਼' : 'Default Reminders'}
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Browser: {notifStatus}
          </span>
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between rounded-2xl bg-[#faf7f2] dark:bg-[#0b1826] p-3.5 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 font-gurmukhi">
              {language === 'pa'
                ? 'ਸਾਰੇ ਦਿਹਾੜਿਆਂ ਤੋਂ 1 ਦਿਨ ਪਹਿਲਾਂ ਯਾਦ ਕਰਵਾਓ'
                : 'Remind 1 day before every occasion'}
            </span>
            <input
              type="checkbox"
              checked={settings.globalReminders.dayBefore}
              onChange={(e) =>
                onUpdateSettings({
                  globalReminders: { ...settings.globalReminders, dayBefore: e.target.checked },
                })
              }
              className="w-4 h-4 accent-amber-600"
            />
          </label>

          <label className="flex items-center justify-between rounded-2xl bg-[#faf7f2] dark:bg-[#0b1826] p-3.5 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200 font-gurmukhi">
              {language === 'pa'
                ? 'ਸਾਰੇ ਦਿਹਾੜਿਆਂ ਵਾਲੇ ਦਿਨ ਯਾਦ ਕਰਵਾਓ'
                : 'Remind on the day of every occasion'}
            </span>
            <input
              type="checkbox"
              checked={settings.globalReminders.onDay}
              onChange={(e) =>
                onUpdateSettings({
                  globalReminders: { ...settings.globalReminders, onDay: e.target.checked },
                })
              }
              className="w-4 h-4 accent-amber-600"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={requestNotificationPermission}
          className="w-full py-2.5 px-4 rounded-xl bg-[#0f3d56] hover:bg-[#134e6f] text-white text-xs sm:text-sm font-bold transition font-gurmukhi"
        >
          {language === 'pa'
            ? 'ਬ੍ਰਾਊਜ਼ਰ ਨੋਟੀਫਿਕੇਸ਼ਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ / ਟੈਸਟ ਕਰੋ'
            : 'Enable & Test Browser Notifications'}
        </button>
      </section>

      {/* Offline & Editable JSON Data Info */}
      <section className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-300 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <Database className="w-4 h-4 text-sky-700 dark:text-sky-400" />
          <span className="font-gurmukhi">
            {language === 'pa' ? 'ਆਫ਼ਲਾਈਨ ਡੇਟਾ ਅਤੇ JSON ਸਰੋਤ' : 'Offline Cache & Editable JSON'}
          </span>
        </div>
        <p className="font-gurmukhi leading-relaxed">
          {language === 'pa'
            ? `ਇਹ ਐਪ ${totalEventsCount} ਦਿਹਾੜਿਆਂ ਨਾਲ ਆਫ਼ਲਾਈਨ ਕੰਮ ਕਰਨ ਲਈ ਤਿਆਰ ਹੈ (ਸਰੋਤ: /data/events.json ਅਤੇ /data/calendar-config.json)।`
            : `Offline-ready PWA caching ${totalEventsCount} active events loaded from editable JSON (/data/calendar-config.json & /data/events.json). Storage mode: ${
                isOfflineCached ? 'Offline Cache Fallback' : 'Fresh Network + Cached'
              }.`}
        </p>
        <div className="pt-1 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <BookOpen className="w-3.5 h-3.5 shrink-0" />
          <span>SGPC 558 PDF (sgpc.net) • Mool 2003 Official ICS • PunjabiCalendar.in • DrikPanchang</span>
        </div>
      </section>
    </div>
  );
}
