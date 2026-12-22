import { Bell, BellRing, ChevronRight } from 'lucide-react';
import type {
  CalendarEvent,
  CategoryMeta,
  EventCategory,
  LanguageMode,
  ReminderSettings,
} from '../types/calendar';
import { formatGregorianReadable, formatNanakshahiReadable } from '../lib/nanakshahi';
import { VerificationBadge } from './VerificationBadge';

interface EventCardProps {
  event: CalendarEvent;
  categoryMeta: CategoryMeta;
  categories?: Record<EventCategory, CategoryMeta>;
  language: LanguageMode;
  reminderPref: ReminderSettings;
  onSelect: (ev: CalendarEvent) => void;
  onQuickToggleReminder: (ev: CalendarEvent) => void;
}

export function EventCard({
  event,
  categoryMeta,
  language,
  reminderPref,
  onSelect,
  onQuickToggleReminder,
}: EventCardProps) {
  const hasReminder = reminderPref.dayBefore || reminderPref.onDay;
  const nDate = event.resolvedNanakshahi;

  return (
    <div
      onClick={() => onSelect(event)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(event);
        }
      }}
      className="group relative rounded-2xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] p-4 shadow-xs hover:border-amber-400/70 dark:hover:border-amber-500/60 transition cursor-pointer flex items-start gap-3"
    >
      {/* Left accent stripe */}
      <div
        className="w-1.5 self-stretch rounded-full shrink-0"
        style={{ backgroundColor: categoryMeta.color }}
      />

      <div className="flex-1 min-w-0 space-y-1.5">
        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="px-2 py-0.5 rounded-full text-[11px] font-semibold text-white"
            style={{ backgroundColor: categoryMeta.color }}
          >
            {language === 'pa'
              ? categoryMeta.pa
              : language === 'en'
                ? categoryMeta.en
                : `${categoryMeta.pa} • ${categoryMeta.en}`}
          </span>
          {!event.verified && (
            <VerificationBadge
              status={event.verificationStatus}
              verified={event.verified}
              language={language}
              compact
            />
          )}
        </div>

        {/* Title */}
        <div>
          {language !== 'en' && (
            <h3 className="font-gurmukhi text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {event.title.pa}
            </h3>
          )}
          {language !== 'pa' && (
            <p
              className={`${
                language === 'en'
                  ? 'text-base font-bold text-slate-900 dark:text-white'
                  : 'text-sm font-medium text-slate-600 dark:text-slate-300'
              }`}
            >
              {event.title.en}
            </p>
          )}
        </div>

        {/* Dual Dates */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300 pt-0.5">
          {nDate && (
            <span className="font-gurmukhi font-semibold text-amber-800 dark:text-amber-300">
              {language === 'pa'
                ? formatNanakshahiReadable(nDate, 'pa')
                : language === 'en'
                  ? formatNanakshahiReadable(nDate, 'en')
                  : `${formatNanakshahiReadable(nDate, 'pa')} (${formatNanakshahiReadable(nDate, 'en')})`}
            </span>
          )}
          <span className="text-slate-400">•</span>
          <span className="font-medium">
            {language === 'pa'
              ? formatGregorianReadable(event.gregorianDate, 'pa')
              : formatGregorianReadable(event.gregorianDate, 'en')}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col items-end justify-between self-stretch shrink-0 gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onQuickToggleReminder(event);
          }}
          aria-label="Toggle reminder"
          className={`p-2 rounded-xl transition ${
            hasReminder
              ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
              : 'bg-stone-100 text-stone-500 hover:text-amber-700 dark:bg-slate-800 dark:text-slate-400'
          }`}
        >
          {hasReminder ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
        </button>
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition" />
      </div>
    </div>
  );
}
