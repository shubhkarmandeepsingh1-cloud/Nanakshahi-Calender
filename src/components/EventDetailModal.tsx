import { Bell, Calendar, ExternalLink, X } from 'lucide-react';
import type {
  CalendarEvent,
  CategoryMeta,
  EventCategory,
  LanguageMode,
  ReminderSettings,
} from '../types/calendar';
import { formatGregorianReadable, formatNanakshahiReadable, getWeekdayIndex, WEEKDAYS } from '../lib/nanakshahi';
import { VerificationBadge } from './VerificationBadge';

interface EventDetailModalProps {
  event: CalendarEvent | null;
  categories: Record<EventCategory, CategoryMeta>;
  language: LanguageMode;
  reminderPref: ReminderSettings;
  onUpdateReminder: (eventId: string, next: ReminderSettings) => void;
  onClose: () => void;
}

export function EventDetailModal({
  event,
  categories,
  language,
  reminderPref,
  onUpdateReminder,
  onClose,
}: EventDetailModalProps) {
  if (!event) return null;

  const cat = categories[event.category];
  const weekday = WEEKDAYS[getWeekdayIndex(event.gregorianDate)];
  const nDate = event.resolvedNanakshahi;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#112233] border border-[#e7dfd3] dark:border-[#1e364d] shadow-2xl p-5 sm:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: cat.color }}
            >
              {language !== 'en' && <span className="font-gurmukhi">{cat.pa}</span>}
              {language === 'both' && <span>•</span>}
              {language !== 'pa' && <span>{cat.en}</span>}
            </span>
            <VerificationBadge
              status={event.verificationStatus}
              verified={event.verified}
              language={language}
              compact
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-600 dark:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Title */}
        <div className="space-y-1.5">
          {language !== 'en' && (
            <h2 className="font-gurmukhi text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
              {event.title.pa}
            </h2>
          )}
          {language !== 'pa' && (
            <h3
              className={`${
                language === 'en'
                  ? 'text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'
                  : 'text-base font-semibold text-slate-700 dark:text-slate-300'
              }`}
            >
              {event.title.en}
            </h3>
          )}
        </div>

        {/* Dual Dates Card */}
        <div className="rounded-2xl bg-[#faf7f2] dark:bg-[#0b1826] border border-[#e7dfd3] dark:border-[#1e364d] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-400">
              {language === 'pa' ? 'ਨਾਨਕਸ਼ਾਹੀ ਤਾਰੀਖ਼' : 'Nanakshahi Date'}
            </div>
            {nDate ? (
              <>
                {language !== 'en' && (
                  <div className="font-gurmukhi text-lg font-bold text-slate-900 dark:text-amber-100 mt-0.5">
                    {formatNanakshahiReadable(nDate, 'pa')}
                  </div>
                )}
                {language !== 'pa' && (
                  <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                    {formatNanakshahiReadable(nDate, 'en')}
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-slate-500 mt-0.5">—</div>
            )}
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-sky-800 dark:text-sky-300 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{language === 'pa' ? 'ਗ੍ਰੈਗੋਰੀਅਨ ਤਾਰੀਖ਼' : 'Gregorian Date'}</span>
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {language === 'pa'
                ? `${formatGregorianReadable(event.gregorianDate, 'pa')} (${weekday.pa})`
                : language === 'en'
                  ? `${formatGregorianReadable(event.gregorianDate, 'en')} (${weekday.en})`
                  : `${formatGregorianReadable(event.gregorianDate, 'en')} • ${weekday.pa}`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              {event.gregorianDate}
            </div>
          </div>
        </div>

        {/* History */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {language === 'pa' ? 'ਸੰਖੇਪ ਇਤਿਹਾਸ / ਵੇਰਵਾ' : language === 'en' ? 'Historical Summary' : 'ਸੰਖੇਪ ਇਤਿਹਾਸ • Historical Summary'}
          </div>
          {language !== 'en' && (
            <p className="font-gurmukhi text-base text-slate-800 dark:text-slate-200 leading-relaxed">
              {event.history.pa}
            </p>
          )}
          {language !== 'pa' && (
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {event.history.en}
            </p>
          )}
        </div>

        {/* Reminders */}
        <div className="rounded-2xl border border-[#e7dfd3] dark:border-[#1e364d] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="font-gurmukhi">
              {language === 'pa'
                ? 'ਯਾਦ-ਦਹਾਨੀ (Reminders)'
                : language === 'en'
                  ? 'Event Reminders'
                  : 'ਯਾਦ-ਦਹਾਨੀ • Event Reminders'}
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer select-none px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={reminderPref.dayBefore}
                onChange={(e) =>
                  onUpdateReminder(event.id, { ...reminderPref, dayBefore: e.target.checked })
                }
                className="rounded accent-amber-600 w-4 h-4"
              />
              <span className="font-gurmukhi">
                {language === 'pa' ? 'ਇਕ ਦਿਨ ਪਹਿਲਾਂ' : language === 'en' ? '1 Day Before' : 'ਇਕ ਦਿਨ ਪਹਿਲਾਂ / Day Before'}
              </span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer select-none px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={reminderPref.onDay}
                onChange={(e) =>
                  onUpdateReminder(event.id, { ...reminderPref, onDay: e.target.checked })
                }
                className="rounded accent-amber-600 w-4 h-4"
              />
              <span className="font-gurmukhi">
                {language === 'pa' ? 'ਉਸੇ ਦਿਨ' : language === 'en' ? 'On the Day' : 'ਉਸੇ ਦਿਨ / On the Day'}
              </span>
            </label>
          </div>
        </div>

        {/* Source & Verification Note */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1.5">
          {event.verificationNote && (
            <div className="text-amber-800 dark:text-amber-300 font-medium font-gurmukhi">
              {language === 'pa'
                ? event.verificationNote.pa
                : language === 'en'
                  ? event.verificationNote.en
                  : `${event.verificationNote.pa} — ${event.verificationNote.en}`}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-400">
            <span>
              <strong>{language === 'pa' ? 'ਸਰੋਤ:' : 'Source:'}</strong> {event.source.name}
            </span>
            <a
              href={event.source.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline font-medium"
            >
              <span>{language === 'pa' ? 'ਲਿੰਕ' : 'Open'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
