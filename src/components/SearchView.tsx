import { Search, ShieldAlert, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type {
  AppSettings,
  CalendarConfigData,
  CalendarEvent,
  CategoryMeta,
  EventCategory,
  ReminderSettings,
} from '../types/calendar';
import { matchesEventSearch } from '../lib/nanakshahi';
import { getEffectiveReminder } from '../lib/reminders';
import { EventCard } from './EventCard';

interface SearchViewProps {
  config: CalendarConfigData;
  events: CalendarEvent[];
  categories: Record<EventCategory, CategoryMeta>;
  settings: AppSettings;
  perEventReminders: Record<string, ReminderSettings>;
  onSelectEvent: (ev: CalendarEvent) => void;
  onQuickToggleReminder: (ev: CalendarEvent) => void;
}

const ALL_CATS: EventCategory[] = [
  'gurpurab',
  'shaheedi',
  'historic',
  'national_holiday',
  'festival',
];

export function SearchView({
  config,
  events,
  categories,
  settings,
  perEventReminders,
  onSelectEvent,
  onQuickToggleReminder,
}: SearchViewProps) {
  const { language } = settings;
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState<EventCategory | 'all'>('all');
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'verified' | 'unverified'>('all');

  const results = useMemo(() => {
    return events.filter((ev) => {
      if (catFilter !== 'all' && ev.category !== catFilter) return false;
      if (verificationFilter === 'verified' && !ev.verified) return false;
      if (verificationFilter === 'unverified' && ev.verified) return false;
      return matchesEventSearch(ev, query, config);
    });
  }, [events, query, catFilter, verificationFilter, config]);

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            language === 'pa'
              ? 'ਦਿਹਾੜਾ, ਗੁਰੂ ਸਾਹਿਬ, ਸ਼ਹੀਦ ਜਾਂ ਤਾਰੀਖ਼ (ਜਿਵੇਂ ੮ ਪੋਹ, 2027-01-15) ਖੋਜੋ...'
              : 'Search event, Guru/Shaheed, or date (e.g. Tegh Bahadur, 8 Poh, 2027-01-15)...'
          }
          className="w-full rounded-2xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] pl-10 pr-10 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 font-gurmukhi"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setCatFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition font-gurmukhi border ${
            catFilter === 'all'
              ? 'bg-[#0f3d56] text-white border-[#0f3d56]'
              : 'bg-white dark:bg-[#112233] text-slate-600 dark:text-slate-300 border-[#e7dfd3] dark:border-[#1e364d]'
          }`}
        >
          {language === 'pa' ? 'ਸਾਰੇ' : 'All'}
        </button>
        {ALL_CATS.map((id) => {
          const cat = categories[id];
          const active = catFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setCatFilter(id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition font-gurmukhi border ${
                active
                  ? 'text-white border-transparent'
                  : 'bg-white dark:bg-[#112233] text-slate-600 dark:text-slate-300 border-[#e7dfd3] dark:border-[#1e364d]'
              }`}
              style={active ? { backgroundColor: cat.color } : undefined}
            >
              {language === 'pa' ? cat.pa : cat.en}
            </button>
          );
        })}
      </div>

      {/* Verification Filter */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-slate-800 p-1">
          {(
            [
              { id: 'all', pa: 'ਸਭ', en: 'All' },
              { id: 'verified', pa: 'ਤਸਦੀਕਸ਼ੁਦਾ', en: 'Verified' },
              { id: 'unverified', pa: 'ਅਪ੍ਰਮਾਣਿਤ / ਵੇਰਵਾ', en: 'Unverified' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setVerificationFilter(item.id)}
              className={`px-2.5 py-1 rounded-lg font-semibold font-gurmukhi transition ${
                verificationFilter === item.id
                  ? 'bg-white dark:bg-[#0f3d56] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {language === 'pa' ? item.pa : item.en}
            </button>
          ))}
        </div>

        <span className="text-slate-500 dark:text-slate-400 font-medium">
          {results.length} {language === 'pa' ? 'ਨਤੀਜੇ' : 'results'}
        </span>
      </div>

      {/* Results List */}
      {results.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#112233] border border-dashed border-[#e7dfd3] dark:border-[#1e364d] p-8 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-300 font-gurmukhi">
            {language === 'pa'
              ? 'ਕੋਈ ਮਿਲਦਾ-ਜੁਲਦਾ ਦਿਹਾੜਾ ਨਹੀਂ ਮਿਲਿਆ।'
              : 'No matching occasions found for your filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {results.map((ev) => (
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
    </div>
  );
}
