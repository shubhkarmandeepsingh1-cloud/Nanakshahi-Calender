import { ArrowLeftRight, CalendarCheck2 } from 'lucide-react';
import { useState } from 'react';
import type {
  AppSettings,
  CalendarConfigData,
  CalendarEvent,
  CategoryMeta,
  EventCategory,
  ReminderSettings,
  SamvatYear,
} from '../types/calendar';
import {
  formatGregorianReadable,
  formatNanakshahiReadable,
  getTodayLocalIso,
  getWeekdayIndex,
  gregorianToNanakshahi,
  nanakshahiToGregorian,
  toGurmukhiNumerals,
  WEEKDAYS,
} from '../lib/nanakshahi';
import { getEffectiveReminder } from '../lib/reminders';
import { EventCard } from './EventCard';

interface ConverterViewProps {
  config: CalendarConfigData;
  events: CalendarEvent[];
  categories: Record<EventCategory, CategoryMeta>;
  settings: AppSettings;
  perEventReminders: Record<string, ReminderSettings>;
  onSelectEvent: (ev: CalendarEvent) => void;
  onQuickToggleReminder: (ev: CalendarEvent) => void;
}

export function ConverterView({
  config,
  events,
  categories,
  settings,
  perEventReminders,
  onSelectEvent,
  onQuickToggleReminder,
}: ConverterViewProps) {
  const { language, version } = settings;
  const todayIso = getTodayLocalIso();
  const initialDate =
    todayIso >= '2026-03-14' && todayIso <= '2028-03-13' ? todayIso : '2027-03-14';

  const [direction, setDirection] = useState<'g_to_n' | 'n_to_g'>('g_to_n');
  const [gregInput, setGregInput] = useState<string>(initialDate);

  const [nSamvat, setNSamvat] = useState<SamvatYear>(559);
  const [nMonth, setNMonth] = useState<number>(1);
  const [nDay, setNDay] = useState<number>(1);

  const activeMonthSpan = config.versions[version].years[String(nSamvat) as '558' | '559'].months.find(
    (m) => m.month === nMonth
  )!;
  const maxDayForMonth = activeMonthSpan.days;
  const safeNDay = Math.min(Math.max(1, nDay), maxDayForMonth);

  const gToN_sgpc = gregorianToNanakshahi(gregInput, 'sgpc', config);
  const gToN_mool = gregorianToNanakshahi(gregInput, 'mool_2003', config);

  const nToG_active = nanakshahiToGregorian(nSamvat, nMonth, safeNDay, version, config);
  const nToG_sgpc = nanakshahiToGregorian(nSamvat, nMonth, safeNDay, 'sgpc', config);
  const nToG_mool = nanakshahiToGregorian(nSamvat, nMonth, safeNDay, 'mool_2003', config);

  const effectiveGregorian =
    direction === 'g_to_n' ? gregInput : (nToG_active.gregorianDate ?? '');

  const matchingEvents = effectiveGregorian
    ? events.filter((e) => e.gregorianDate === effectiveGregorian)
    : [];

  return (
    <div className="space-y-4">
      {/* Direction Toggle */}
      <div className="rounded-2xl bg-stone-200/70 dark:bg-slate-800 p-1 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setDirection('g_to_n')}
          className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition font-gurmukhi ${
            direction === 'g_to_n'
              ? 'bg-white dark:bg-[#0f3d56] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {language === 'pa'
            ? 'ਅੰਗਰੇਜ਼ੀ → ਨਾਨਕਸ਼ਾਹੀ'
            : language === 'en'
              ? 'Gregorian → Nanakshahi'
              : 'Gregorian → ਨਾਨਕਸ਼ਾਹੀ'}
        </button>
        <button
          type="button"
          onClick={() => setDirection('n_to_g')}
          className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition font-gurmukhi ${
            direction === 'n_to_g'
              ? 'bg-white dark:bg-[#0f3d56] text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {language === 'pa'
            ? 'ਨਾਨਕਸ਼ਾਹੀ → ਅੰਗਰੇਜ਼ੀ'
            : language === 'en'
              ? 'Nanakshahi → Gregorian'
              : 'ਨਾਨਕਸ਼ਾਹੀ → Gregorian'}
        </button>
      </div>

      {/* Converter Input Card */}
      <div className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-5 space-y-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <ArrowLeftRight className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span className="font-gurmukhi">
            {language === 'pa'
              ? 'ਦੋ-ਤਰਫ਼ਾ ਤਾਰੀਖ਼ ਤਬਦੀਲੀ (ਸੰਮਤ 558–559)'
              : 'Two-Way Date Converter (Samvat 558–559)'}
          </span>
        </div>

        {direction === 'g_to_n' ? (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 font-gurmukhi">
              {language === 'pa'
                ? 'ਗ੍ਰੈਗੋਰੀਅਨ ਤਾਰੀਖ਼ ਚੁਣੋ (2026-03-14 ਤੋਂ 2028-03-13):'
                : 'Select Gregorian Date (2026-03-14 to 2028-03-13):'}
            </label>
            <input
              type="date"
              min="2026-03-14"
              max="2028-03-13"
              value={gregInput}
              onChange={(e) => setGregInput(e.target.value)}
              className="w-full rounded-2xl bg-[#faf7f2] dark:bg-[#0b1826] border border-[#e7dfd3] dark:border-[#1e364d] px-4 py-3 text-base font-semibold text-slate-900 dark:text-white"
            />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 font-gurmukhi">
                {language === 'en' ? 'Samvat' : 'ਸੰਮਤ'}
              </label>
              <select
                value={nSamvat}
                onChange={(e) => setNSamvat(Number(e.target.value) as SamvatYear)}
                className="w-full rounded-xl bg-[#faf7f2] dark:bg-[#0b1826] border border-[#e7dfd3] dark:border-[#1e364d] px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white"
              >
                <option value={558}>558 ({toGurmukhiNumerals(558)})</option>
                <option value={559}>559 ({toGurmukhiNumerals(559)})</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 font-gurmukhi">
                {language === 'en' ? 'Month' : 'ਮਹੀਨਾ'}
              </label>
              <select
                value={nMonth}
                onChange={(e) => setNMonth(Number(e.target.value))}
                className="w-full rounded-xl bg-[#faf7f2] dark:bg-[#0b1826] border border-[#e7dfd3] dark:border-[#1e364d] px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white font-gurmukhi"
              >
                {config.months.map((m) => (
                  <option key={m.index} value={m.index}>
                    {language === 'en' ? m.en : `${m.pa} (${m.en})`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1 font-gurmukhi">
                {language === 'en' ? `Day (1–${maxDayForMonth})` : `ਦਿਨ (੧–${toGurmukhiNumerals(maxDayForMonth)})`}
              </label>
              <select
                value={safeNDay}
                onChange={(e) => setNDay(Number(e.target.value))}
                className="w-full rounded-xl bg-[#faf7f2] dark:bg-[#0b1826] border border-[#e7dfd3] dark:border-[#1e364d] px-3 py-2.5 text-sm font-bold text-slate-900 dark:text-white font-gurmukhi"
              >
                {Array.from({ length: maxDayForMonth }, (_, idx) => idx + 1).map((d) => (
                  <option key={d} value={d}>
                    {toGurmukhiNumerals(d)} ({d})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Side-by-side SGPC vs Mool Output */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div
            className={`rounded-2xl p-4 border ${
              version === 'sgpc'
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400/70'
                : 'bg-[#faf7f2] dark:bg-[#0b1826] border-[#e7dfd3] dark:border-[#1e364d]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              <span>SGPC {version === 'sgpc' ? '• Active' : ''}</span>
              <CalendarCheck2 className="w-3.5 h-3.5" />
            </div>
            {direction === 'g_to_n' ? (
              gToN_sgpc ? (
                <div className="mt-1.5 space-y-0.5">
                  <div className="font-gurmukhi text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatNanakshahiReadable(gToN_sgpc, 'pa')}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {formatNanakshahiReadable(gToN_sgpc, 'en')}
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-xs text-slate-500">Out of range (2026-03-14 to 2028-03-13)</div>
              )
            ) : nToG_sgpc.valid && nToG_sgpc.gregorianDate ? (
              <div className="mt-1.5 space-y-0.5">
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {formatGregorianReadable(nToG_sgpc.gregorianDate, 'en')}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-gurmukhi">
                  {WEEKDAYS[getWeekdayIndex(nToG_sgpc.gregorianDate)].pa} • {nToG_sgpc.gregorianDate}
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-amber-700 dark:text-amber-300">{nToG_sgpc.error}</div>
            )}
          </div>

          <div
            className={`rounded-2xl p-4 border ${
              version === 'mool_2003'
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400/70'
                : 'bg-[#faf7f2] dark:bg-[#0b1826] border-[#e7dfd3] dark:border-[#1e364d]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sky-800 dark:text-sky-300">
              <span>Mool 2003 {version === 'mool_2003' ? '• Active' : ''}</span>
              <CalendarCheck2 className="w-3.5 h-3.5" />
            </div>
            {direction === 'g_to_n' ? (
              gToN_mool ? (
                <div className="mt-1.5 space-y-0.5">
                  <div className="font-gurmukhi text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatNanakshahiReadable(gToN_mool, 'pa')}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {formatNanakshahiReadable(gToN_mool, 'en')}
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-xs text-slate-500">Out of range (2026-03-14 to 2028-03-13)</div>
              )
            ) : nToG_mool.valid && nToG_mool.gregorianDate ? (
              <div className="mt-1.5 space-y-0.5">
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {formatGregorianReadable(nToG_mool.gregorianDate, 'en')}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-gurmukhi">
                  {WEEKDAYS[getWeekdayIndex(nToG_mool.gregorianDate)].pa} • {nToG_mool.gregorianDate}
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-amber-700 dark:text-amber-300">{nToG_mool.error}</div>
            )}
          </div>
        </div>
      </div>

      {/* Matching Events */}
      {effectiveGregorian && (
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 px-1 font-gurmukhi">
            {language === 'pa'
              ? `ਇਸ ਤਾਰੀਖ਼ (${effectiveGregorian}) ਦੇ ਦਿਹਾੜੇ`
              : `Occasions on ${effectiveGregorian} (${settings.version === 'sgpc' ? 'SGPC' : 'Mool 2003'})`}
          </h3>
          {matchingEvents.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#112233] border border-dashed border-[#e7dfd3] dark:border-[#1e364d] p-4 text-sm text-slate-500 dark:text-slate-400 font-gurmukhi">
              {language === 'pa'
                ? 'ਇਸ ਤਾਰੀਖ਼ ਉੱਤੇ ਕੋਈ ਵਿਸ਼ੇਸ਼ ਦਿਹਾੜਾ ਦਰਜ ਨਹੀਂ ਹੈ।'
                : 'No occasion listed on this date.'}
            </div>
          ) : (
            <div className="space-y-2">
              {matchingEvents.map((ev) => (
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
      )}
    </div>
  );
}
