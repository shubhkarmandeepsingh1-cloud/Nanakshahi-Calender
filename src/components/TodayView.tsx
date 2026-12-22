import { AlertTriangle, BellRing, CalendarDays, ShieldCheck, Sparkles } from 'lucide-react';
import type {
  AppSettings,
  CalendarConfigData,
  CalendarEvent,
  CategoryMeta,
  EventCategory,
  ReminderSettings,
} from '../types/calendar';
import {
  diffDaysIso,
  formatGregorianReadable,
  formatNanakshahiReadable,
  getTodayLocalIso,
  getWeekdayIndex,
  gregorianToNanakshahi,
  toGurmukhiNumerals,
  WEEKDAYS,
} from '../lib/nanakshahi';
import type { DueReminderAlert } from '../lib/reminders';
import { getEffectiveReminder } from '../lib/reminders';
import { EventCard } from './EventCard';

interface TodayViewProps {
  config: CalendarConfigData;
  events: CalendarEvent[];
  categories: Record<EventCategory, CategoryMeta>;
  settings: AppSettings;
  perEventReminders: Record<string, ReminderSettings>;
  dueAlerts: DueReminderAlert[];
  onSelectEvent: (ev: CalendarEvent) => void;
  onQuickToggleReminder: (ev: CalendarEvent) => void;
  onOpenCalendarToday: () => void;
}

export function TodayView({
  config,
  events,
  categories,
  settings,
  perEventReminders,
  dueAlerts,
  onSelectEvent,
  onQuickToggleReminder,
  onOpenCalendarToday,
}: TodayViewProps) {
  const { language, version } = settings;
  const todayIso = getTodayLocalIso();
  const todayN = gregorianToNanakshahi(todayIso, version, config);
  const weekday = WEEKDAYS[getWeekdayIndex(todayIso)];
  const versionDef = config.versions[version];

  const todaysEvents = events.filter((e) => e.gregorianDate === todayIso);
  const upcomingEvents = events
    .filter((e) => e.gregorianDate > todayIso && diffDaysIso(todayIso, e.gregorianDate) <= 60)
    .slice(0, 14);

  const fallbackUpcoming =
    upcomingEvents.length > 0 ? upcomingEvents : events.slice(0, 12);

  return (
    <div className="space-y-5">
      {/* Due Reminders Banner (if active reminders match Today or Tomorrow) */}
      {dueAlerts.length > 0 && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold text-sm">
            <BellRing className="w-4 h-4 shrink-0" />
            <span className="font-gurmukhi">
              {language === 'pa'
                ? 'ਸਰਗਰਮ ਯਾਦ-ਦਹਾਨੀ'
                : language === 'en'
                  ? 'Active Reminders'
                  : 'ਸਰਗਰਮ ਯਾਦ-ਦਹਾਨੀ • Active Reminders'}
            </span>
          </div>
          <div className="space-y-1.5">
            {dueAlerts.map((alert) => (
              <button
                key={alert.id}
                type="button"
                onClick={() => onSelectEvent(alert.event)}
                className="w-full text-left rounded-xl bg-white/80 dark:bg-slate-900/70 px-3 py-2 text-xs sm:text-sm hover:bg-white transition flex items-center justify-between gap-2"
              >
                <span className="font-gurmukhi font-semibold text-slate-900 dark:text-white truncate">
                  {alert.timing === 'on_day'
                    ? language === 'en'
                      ? 'Today: '
                      : 'ਅੱਜ: '
                    : language === 'en'
                      ? 'Tomorrow: '
                      : 'ਕੱਲ੍ਹ: '}
                  {language === 'en' ? alert.event.title.en : alert.event.title.pa}
                </span>
                <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300 shrink-0">
                  {alert.event.gregorianDate}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hero Date Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f3d56] via-[#134e6f] to-[#0a2738] text-white p-5 sm:p-6 shadow-lg">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
        <div className="relative flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-amber-200 backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="font-gurmukhi">
                {language === 'pa' ? 'ਅੱਜ ਦੀ ਤਾਰੀਖ਼' : language === 'en' ? "Today's Date" : 'ਅੱਜ • Today'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 border border-amber-400/40 text-amber-100">
              {versionDef.shortLabel[language === 'pa' ? 'pa' : 'en']}
            </span>
          </div>

          {todayN ? (
            <div className="space-y-1 pt-1">
              {language !== 'en' && (
                <div className="font-gurmukhi text-3xl sm:text-4xl font-extrabold tracking-tight text-amber-100">
                  {toGurmukhiNumerals(todayN.day)} {todayN.monthMeta.pa}{' '}
                  <span className="text-amber-300">{toGurmukhiNumerals(todayN.samvat)}</span>
                </div>
              )}
              {language !== 'pa' && (
                <div
                  className={`${
                    language === 'en'
                      ? 'text-3xl sm:text-4xl font-extrabold text-amber-100'
                      : 'text-lg font-semibold text-sky-100'
                  }`}
                >
                  {formatNanakshahiReadable(todayN, 'en')}
                </div>
              )}
              <div className="text-sm text-sky-200/90 pt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-gurmukhi font-medium">
                  {language === 'pa'
                    ? `${weekday.pa} • ${formatGregorianReadable(todayIso, 'pa')}`
                    : language === 'en'
                      ? `${weekday.en} • ${formatGregorianReadable(todayIso, 'en')}`
                      : `${weekday.pa} (${weekday.en}) • ${formatGregorianReadable(todayIso, 'en')}`}
                </span>
                <span className="text-sky-300/70">•</span>
                <span className="font-gurmukhi text-amber-200">
                  {todayN.monthMeta.paSeason} / {todayN.monthMeta.enSeason}
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-1 pt-1">
              <div className="text-2xl font-bold">{formatGregorianReadable(todayIso, 'en')}</div>
              <p className="text-sm text-amber-200 font-gurmukhi">
                {language === 'pa'
                  ? 'ਮੌਜੂਦਾ ਡੇਟਾ ਸੰਮਤ 558–559 (ਮਾਰਚ 2026 – ਮਾਰਚ 2028) ਤੱਕ ਹੈ।'
                  : 'Configured dataset covers Samvat 558–559 (Mar 2026 – Mar 2028).'}
              </p>
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenCalendarToday}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold transition shadow-xs"
            >
              <CalendarDays className="w-4 h-4" />
              <span className="font-gurmukhi">
                {language === 'pa'
                  ? 'ਮਹੀਨਾਵਾਰ ਕੈਲੰਡਰ ਖੋਲ੍ਹੋ'
                  : language === 'en'
                    ? 'Open Month Calendar'
                    : 'ਮਹੀਨਾਵਾਰ ਕੈਲੰਡਰ • Open Calendar'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Version Verification Notice */}
      <div className="rounded-2xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-3.5 flex items-start gap-3 text-xs">
        {version === 'sgpc' ? (
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        )}
        <div className="space-y-0.5 text-slate-700 dark:text-slate-300">
          {version === 'sgpc' ? (
            <>
              <div className="font-bold text-slate-900 dark:text-white font-gurmukhi">
                {language === 'pa'
                  ? 'SGPC 558 ਤਸਦੀਕਸ਼ੁਦਾ • SGPC 559 ਅਧਿਕਾਰਤ ਜੰਤਰੀ ਪੈਂਡਿੰਗ'
                  : 'SGPC 558 Verified • SGPC 559 Pending Official Jantri'}
              </div>
              <p className="font-gurmukhi">
                {language === 'pa'
                  ? 'ਸੰਮਤ 558 SGPC PDF ਤੋਂ ਤਸਦੀਕ ਹੈ। 2027 (559) ਦੀਆਂ ਅਜੇ ਅਪ੍ਰਕਾਸ਼ਿਤ ਤਾਰੀਖ਼ਾਂ "ਅਪ੍ਰਮਾਣਿਤ 559" ਵਜੋਂ ਸਰੋਤ ਸਮੇਤ ਦਰਜ ਹਨ।'
                  : 'Samvat 558 matches official SGPC PDF; Samvat 559 (2027–28) dates awaiting SGPC release are explicitly marked Unverified with sources.'}
              </p>
            </>
          ) : (
            <>
              <div className="font-bold text-slate-900 dark:text-white font-gurmukhi">
                {language === 'pa'
                  ? 'ਮੂਲ ਨਾਨਕਸ਼ਾਹੀ (2003) — ਪੱਕੇ ਸੂਰਜੀ ਨਿਯਮ'
                  : 'Mool Nanakshahi (2003) — Fixed Solar Rules'}
              </div>
              <p className="font-gurmukhi">
                {language === 'pa'
                  ? 'ਸੰਮਤ 558 ਅਤੇ 559 ਦੀਆਂ ਸੂਰਜੀ ਤਾਰੀਖ਼ਾਂ ਪ੍ਰਕਾਸ਼ਿਤ 2003 ਮੂਲ ਢਾਂਚੇ ਅਨੁਸਾਰ ਹਨ; ਚੰਦਰ ਤਿਉਹਾਰ ਵੱਖਰੇ ਚਿੰਨ੍ਹਿਤ ਹਨ।'
                  : 'Solar dates for 558 & 559 follow the published 2003 rule; lunar/tradition variants remain tagged transparently.'}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Today's Occasions */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 font-gurmukhi px-1">
          {language === 'pa'
            ? 'ਅੱਜ ਦੇ ਦਿਹਾੜੇ'
            : language === 'en'
              ? "Today's Occasions"
              : "ਅੱਜ ਦੇ ਦਿਹਾੜੇ • Today's Occasions"}
        </h2>
        {todaysEvents.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#112233] border border-dashed border-[#e7dfd3] dark:border-[#1e364d] p-4 text-sm text-slate-500 dark:text-slate-400 font-gurmukhi">
            {language === 'pa'
              ? 'ਅੱਜ ਕੋਈ ਵਿਸ਼ੇਸ਼ ਦਿਹਾੜਾ ਦਰਜ ਨਹੀਂ ਹੈ।'
              : language === 'en'
                ? 'No scheduled occasion on today’s date.'
                : 'ਅੱਜ ਕੋਈ ਵਿਸ਼ੇਸ਼ ਦਿਹਾੜਾ ਦਰਜ ਨਹੀਂ ਹੈ • No scheduled occasion today.'}
          </div>
        ) : (
          <div className="space-y-2.5">
            {todaysEvents.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                categoryMeta={categories[ev.category]}
                language={language}
                reminderPref={getEffectiveReminder(
                  ev.id,
                  perEventReminders,
                  settings.globalReminders
                )}
                onSelect={onSelectEvent}
                onQuickToggleReminder={onQuickToggleReminder}
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 font-gurmukhi">
            {language === 'pa'
              ? 'ਆਉਣ ਵਾਲੇ ਪ੍ਰਮੁੱਖ ਦਿਹਾੜੇ'
              : language === 'en'
                ? 'Upcoming Occasions'
                : 'ਆਉਣ ਵਾਲੇ ਦਿਹਾੜੇ • Upcoming Occasions'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {fallbackUpcoming.length}
          </span>
        </div>
        <div className="space-y-2.5">
          {fallbackUpcoming.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              categoryMeta={categories[ev.category]}
              language={language}
              reminderPref={getEffectiveReminder(
                ev.id,
                perEventReminders,
                settings.globalReminders
              )}
              onSelect={onSelectEvent}
              onQuickToggleReminder={onQuickToggleReminder}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
