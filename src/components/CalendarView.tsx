import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { useMemo, useState } from 'react';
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
  getGregorianMonthCells,
  getNanakshahiMonthCells,
  getTodayLocalIso,
  getWeekdayIndex,
  GREGORIAN_MONTHS_EN,
  GREGORIAN_MONTHS_PA,
  gregorianToNanakshahi,
  toGurmukhiNumerals,
  WEEKDAYS,
} from '../lib/nanakshahi';
import { getEffectiveReminder } from '../lib/reminders';
import { EventCard } from './EventCard';

interface CalendarViewProps {
  config: CalendarConfigData;
  events: CalendarEvent[];
  categories: Record<EventCategory, CategoryMeta>;
  settings: AppSettings;
  perEventReminders: Record<string, ReminderSettings>;
  onSelectEvent: (ev: CalendarEvent) => void;
  onQuickToggleReminder: (ev: CalendarEvent) => void;
}

const CATEGORY_ORDER: EventCategory[] = [
  'gurpurab',
  'shaheedi',
  'historic',
  'national_holiday',
  'festival',
];

const GREGORIAN_MONTH_KEYS: Array<{ year: number; month: number }> = [];
for (let m = 3; m <= 12; m++) GREGORIAN_MONTH_KEYS.push({ year: 2026, month: m });
for (let m = 1; m <= 12; m++) GREGORIAN_MONTH_KEYS.push({ year: 2027, month: m });
for (let m = 1; m <= 3; m++) GREGORIAN_MONTH_KEYS.push({ year: 2028, month: m });

export function CalendarView({
  config,
  events,
  categories,
  settings,
  perEventReminders,
  onSelectEvent,
  onQuickToggleReminder,
}: CalendarViewProps) {
  const { language, version } = settings;
  const todayIso = getTodayLocalIso();
  const initialN = gregorianToNanakshahi(todayIso, version, config);

  const [viewMode, setViewMode] = useState<'nanakshahi' | 'gregorian'>('nanakshahi');
  const [samvat, setSamvat] = useState<SamvatYear>(initialN?.samvat ?? 558);
  const [nMonth, setNMonth] = useState<number>(initialN?.month ?? 10);

  const [gIdx, setGIdx] = useState<number>(() => {
    const [ty, tm] = todayIso.split('-').map(Number);
    const found = GREGORIAN_MONTH_KEYS.findIndex((x) => x.year === ty && x.month === tm);
    return found >= 0 ? found : 10; // default Jan 2027 if outside
  });

  const [selectedIso, setSelectedIso] = useState<string>(
    initialN ? todayIso : config.versions[version].years['559'].startGregorian
  );
  const [activeCategories, setActiveCategories] = useState<EventCategory[]>(CATEGORY_ORDER);
  const [showMonthlyMarkers, setShowMonthlyMarkers] = useState<boolean>(true);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (!activeCategories.includes(ev.category)) return false;
      if (
        !showMonthlyMarkers &&
        (ev.subType === 'sangrand' || ev.subType === 'puranmashi' || ev.subType === 'masya')
      ) {
        return false;
      }
      return true;
    });
  }, [events, activeCategories, showMonthlyMarkers]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const ev of filteredEvents) {
      const arr = map.get(ev.gregorianDate) ?? [];
      arr.push(ev);
      map.set(ev.gregorianDate, arr);
    }
    return map;
  }, [filteredEvents]);

  const nanakshahiGrid = useMemo(
    () => getNanakshahiMonthCells(samvat, nMonth, version, config),
    [samvat, nMonth, version, config]
  );

  const gregorianKey = GREGORIAN_MONTH_KEYS[gIdx];
  const gregorianGrid = useMemo(
    () => getGregorianMonthCells(gregorianKey.year, gregorianKey.month, version, config),
    [gregorianKey.year, gregorianKey.month, version, config]
  );

  const activeCells = viewMode === 'nanakshahi' ? nanakshahiGrid.cells : gregorianGrid.cells;
  const startWeekday =
    viewMode === 'nanakshahi' ? nanakshahiGrid.startWeekday : gregorianGrid.startWeekday;

  const selectedDayEvents = eventsByDate.get(selectedIso) ?? [];
  const selectedN = gregorianToNanakshahi(selectedIso, version, config);

  const stepMonth = (dir: -1 | 1) => {
    if (viewMode === 'nanakshahi') {
      const nextM = nMonth + dir;
      if (nextM < 1) {
        if (samvat === 559) {
          setSamvat(558);
          setNMonth(12);
        }
      } else if (nextM > 12) {
        if (samvat === 558) {
          setSamvat(559);
          setNMonth(1);
        }
      } else {
        setNMonth(nextM);
      }
    } else {
      const nextIdx = gIdx + dir;
      if (nextIdx >= 0 && nextIdx < GREGORIAN_MONTH_KEYS.length) {
        setGIdx(nextIdx);
      }
    }
  };

  const toggleCategory = (cat: EventCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter((c) => c !== cat) : prev) : [...prev, cat]
    );
  };

  return (
    <div className="space-y-4">
      {/* View Mode Switcher & Year Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setViewMode('nanakshahi')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition font-gurmukhi ${
              viewMode === 'nanakshahi'
                ? 'bg-white dark:bg-[#0f3d56] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {language === 'pa'
              ? 'ਨਾਨਕਸ਼ਾਹੀ ਮਹੀਨਾ'
              : language === 'en'
                ? 'Nanakshahi Month'
                : 'ਨਾਨਕਸ਼ਾਹੀ • Nanakshahi'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('gregorian')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition font-gurmukhi ${
              viewMode === 'gregorian'
                ? 'bg-white dark:bg-[#0f3d56] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {language === 'pa'
              ? 'ਅੰਗਰੇਜ਼ੀ ਮਹੀਨਾ'
              : language === 'en'
                ? 'Gregorian Month'
                : 'ਅੰਗਰੇਜ਼ੀ • Gregorian'}
          </button>
        </div>

        {viewMode === 'nanakshahi' && (
          <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-800 p-1">
            {([558, 559] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSamvat(yr)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition font-gurmukhi ${
                  samvat === yr
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {language === 'en' ? `Samvat ${yr}` : `ਸੰਮਤ ${toGurmukhiNumerals(yr)}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Horizontal 12-Month Strip (in Nanakshahi Mode) */}
      {viewMode === 'nanakshahi' && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {config.months.map((m) => {
            const active = m.index === nMonth;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setNMonth(m.index)}
                className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs transition flex flex-col items-center ${
                  active
                    ? 'bg-[#0f3d56] text-white border-[#0f3d56] shadow-xs'
                    : 'bg-white dark:bg-[#112233] text-slate-700 dark:text-slate-200 border-[#e7dfd3] dark:border-[#1e364d]'
                }`}
              >
                {language !== 'en' && <span className="font-gurmukhi font-bold">{m.pa}</span>}
                {language !== 'pa' && <span className="text-[11px] opacity-90">{m.en}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Calendar Header Card */}
      <div className="rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#e7dfd3] dark:border-[#1e364d] bg-[#faf7f2]/70 dark:bg-[#0d1c2b]">
          <button
            type="button"
            onClick={() => stepMonth(-1)}
            aria-label="Previous month"
            className="p-2 rounded-xl hover:bg-stone-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            {viewMode === 'nanakshahi' ? (
              <>
                <div className="font-gurmukhi text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {language !== 'en' && `${nanakshahiGrid.meta.pa} ${toGurmukhiNumerals(samvat)}`}
                  {language === 'both' && ' • '}
                  {language !== 'pa' && `${nanakshahiGrid.meta.en} ${samvat}`}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {formatGregorianReadable(nanakshahiGrid.startGregorian, 'en')} —{' '}
                  {formatGregorianReadable(nanakshahiGrid.endGregorian, 'en')}
                  {!nanakshahiGrid.yearVerified && (
                    <span className="ml-2 text-amber-700 dark:text-amber-400 font-semibold">
                      • {language === 'pa' ? 'SGPC 559 ਪੈਂਡਿੰਗ' : 'Pending SGPC 559'}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <div className="font-gurmukhi text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                {language !== 'en' &&
                  `${GREGORIAN_MONTHS_PA[gregorianKey.month - 1]} ${toGurmukhiNumerals(gregorianKey.year)}`}
                {language === 'both' && ' • '}
                {language !== 'pa' &&
                  `${GREGORIAN_MONTHS_EN[gregorianKey.month - 1]} ${gregorianKey.year}`}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => stepMonth(1)}
            aria-label="Next month"
            className="p-2 rounded-xl hover:bg-stone-200/70 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="px-3 py-2.5 border-b border-[#e7dfd3] dark:border-[#1e364d] flex flex-wrap items-center gap-1.5">
          {CATEGORY_ORDER.map((catId) => {
            const cat = categories[catId];
            const active = activeCategories.includes(catId);
            return (
              <button
                key={catId}
                type="button"
                onClick={() => toggleCategory(catId)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition border ${
                  active
                    ? 'text-white border-transparent shadow-xs'
                    : 'bg-transparent text-slate-500 dark:text-slate-400 border-stone-300 dark:border-slate-700 opacity-60'
                }`}
                style={active ? { backgroundColor: cat.color } : undefined}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? '#ffffff' : cat.color }}
                />
                <span className="font-gurmukhi">
                  {language === 'pa' ? cat.pa : cat.en}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowMonthlyMarkers((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              showMonthlyMarkers
                ? 'bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800'
                : 'text-slate-500 border-stone-300 dark:border-slate-700'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span className="font-gurmukhi">
              {language === 'pa' ? 'ਸੰਗਰਾਂਦ/ਪੂਰਨਮਾਸ਼ੀ/ਮੱਸਿਆ' : 'Sangrand / Moon'}
            </span>
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 text-center text-[11px] font-bold py-2 bg-stone-50 dark:bg-[#0d1c2b] border-b border-[#e7dfd3] dark:border-[#1e364d]">
          {WEEKDAYS.map((wd) => (
            <div key={wd.index} className="text-slate-600 dark:text-slate-300 font-gurmukhi">
              {language === 'pa' ? wd.paShort : language === 'en' ? wd.enShort : `${wd.paShort}`}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-px bg-[#e7dfd3] dark:bg-[#1e364d]">
          {Array.from({ length: startWeekday }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-[68px] sm:min-h-[78px] bg-stone-50/70 dark:bg-[#0b1724]" />
          ))}

          {activeCells.map((cell) => {
            const cellEvents = eventsByDate.get(cell.gregorianDate) ?? [];
            const isSelected = cell.gregorianDate === selectedIso;
            const isToday = cell.gregorianDate === todayIso;
            const hasUnverified = cellEvents.some((e) => !e.verified);
            const gMonthShort = GREGORIAN_MONTHS_EN[cell.gregorianMonth - 1].slice(0, 3);
            const primaryDayText =
              viewMode === 'nanakshahi'
                ? cell.nanakshahi
                  ? toGurmukhiNumerals(cell.nanakshahi.day)
                  : '—'
                : cell.nanakshahi
                  ? toGurmukhiNumerals(cell.nanakshahi.day)
                  : String(cell.gregorianDay);

            return (
              <button
                key={cell.gregorianDate}
                type="button"
                onClick={() => setSelectedIso(cell.gregorianDate)}
                className={`relative min-h-[68px] sm:min-h-[78px] p-1.5 flex flex-col justify-between text-left transition ${
                  isSelected
                    ? 'bg-amber-50 dark:bg-amber-950/40 ring-2 ring-inset ring-amber-500 z-10'
                    : isToday
                      ? 'bg-sky-50/80 dark:bg-sky-950/40'
                      : 'bg-white dark:bg-[#112233] hover:bg-stone-50 dark:hover:bg-[#162b40]'
                }`}
              >
                {/* Top row: Nanakshahi Gurmukhi numeral + Gregorian date */}
                <div className="flex items-start justify-between gap-0.5 w-full">
                  <span
                    className={`font-gurmukhi text-base sm:text-lg font-extrabold leading-none ${
                      cell.nanakshahi?.day === 1
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {primaryDayText}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold leading-none ${
                      isToday
                        ? 'px-1 py-0.5 rounded bg-sky-700 text-white'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {cell.gregorianDay === 1 && viewMode === 'nanakshahi'
                      ? `${cell.gregorianDay} ${gMonthShort}`
                      : cell.gregorianDay}
                  </span>
                </div>

                {/* Middle: Month transition tag if in Gregorian view and 1st of Desi month */}
                {viewMode === 'gregorian' && cell.nanakshahi?.day === 1 && (
                  <div className="font-gurmukhi text-[10px] font-bold text-amber-700 dark:text-amber-300 truncate leading-tight">
                    {language === 'en' ? cell.nanakshahi.monthMeta.en : cell.nanakshahi.monthMeta.pa}
                  </div>
                )}

                {/* Bottom: Category dots + unverified ring */}
                <div className="flex items-center gap-1 flex-wrap pt-1">
                  {cellEvents.slice(0, 4).map((ev) => (
                    <span
                      key={ev.id}
                      className={`w-2 h-2 rounded-full ${
                        !ev.verified ? 'ring-1 ring-amber-500 ring-offset-1 dark:ring-offset-[#112233]' : ''
                      }`}
                      style={{ backgroundColor: categories[ev.category].color }}
                      title={ev.title.en}
                    />
                  ))}
                  {cellEvents.length > 4 && (
                    <span className="text-[9px] font-bold text-slate-500 dark:text-slate-400">
                      +{cellEvents.length - 4}
                    </span>
                  )}
                  {hasUnverified && cellEvents.length === 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel */}
      <section className="space-y-2.5">
        <div className="rounded-2xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-gurmukhi text-base font-bold text-slate-900 dark:text-white">
              {selectedN
                ? language === 'pa'
                  ? formatNanakshahiReadable(selectedN, 'pa')
                  : language === 'en'
                    ? formatNanakshahiReadable(selectedN, 'en')
                    : `${formatNanakshahiReadable(selectedN, 'pa')} • ${formatNanakshahiReadable(selectedN, 'en')}`
                : formatGregorianReadable(selectedIso, 'en')}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-gurmukhi">
              {language === 'pa'
                ? `${WEEKDAYS[getWeekdayIndex(selectedIso)].pa} • ${formatGregorianReadable(selectedIso, 'pa')}`
                : `${WEEKDAYS[getWeekdayIndex(selectedIso)].en} • ${formatGregorianReadable(selectedIso, 'en')} (${selectedIso})`}
            </div>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-stone-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            {selectedDayEvents.length}{' '}
            {language === 'pa' ? 'ਦਿਹਾੜੇ' : selectedDayEvents.length === 1 ? 'occasion' : 'occasions'}
          </span>
        </div>

        {selectedDayEvents.length === 0 ? (
          <div className="rounded-2xl bg-white/70 dark:bg-[#112233]/70 border border-dashed border-[#e7dfd3] dark:border-[#1e364d] p-4 text-sm text-slate-500 dark:text-slate-400 font-gurmukhi">
            {language === 'pa'
              ? 'ਇਸ ਤਾਰੀਖ਼ ਲਈ ਕੋਈ ਪ੍ਰਮੁੱਖ ਦਿਹਾੜਾ ਦਰਜ ਨਹੀਂ ਹੈ।'
              : 'No events matching the active category filters on this date.'}
          </div>
        ) : (
          <div className="space-y-2">
            {selectedDayEvents.map((ev) => (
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
    </div>
  );
}
